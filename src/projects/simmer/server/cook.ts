import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { supabaseAdmin } from "@/lib/supabase/server";
import { comboKey, parseKey, type PotItem } from "../comboKey";
import { computeStats } from "../effects";
import { INGREDIENT_BY_ID } from "../ingredients";
import { METHODS, type CookResponse, type Dish, type Method } from "../types";
import { DISH_SCHEMA, PROMPT_VERSION, SYSTEM_PROMPT } from "./prompt";

const MODEL = "claude-haiku-5-5";

export type DishRow = {
  id: string;
  combo_key: string;
  variant: number;
  name: string;
  emoji: string;
  cuisine: string;
  method: Method;
  steps: string[];
  flavor: string;
  is_dubious: boolean;
};

type Draft = Omit<DishRow, "id" | "combo_key" | "variant">;

const BLOCKLIST = /\b(vodka|whiskey|whisky|beer|wine|rum|tequila|cocaine|poison|bleach)\b/i;

function disaster(items: PotItem[]): Draft {
  const names = items.map((i) => INGREDIENT_BY_ID.get(i.id)?.name ?? i.id);
  return {
    name: "Kitchen Disaster",
    emoji: "💥",
    cuisine: "Unknown",
    method: "boiled",
    steps: [],
    flavor: `${names.join(" and ")} had a disagreement in the pot. Nobody won.`,
    is_dubious: true,
  };
}

/** Strictly validate model output. Returns null if anything is off. */
function validate(raw: unknown): Draft | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const { name, emoji, cuisine, method, steps, flavor, is_dubious } = r;
  if (typeof name !== "string" || name.length < 2 || name.length > 40) return null;
  if (typeof emoji !== "string" || emoji.length < 1 || emoji.length > 12) return null;
  if (typeof cuisine !== "string" || cuisine.length > 32) return null;
  if (typeof method !== "string" || !(METHODS as readonly string[]).includes(method)) return null;
  if (!Array.isArray(steps) || steps.length > 5) return null;
  if (!steps.every((s) => typeof s === "string" && s.length <= 140)) return null;
  if (typeof flavor !== "string" || flavor.length > 160) return null;
  if (typeof is_dubious !== "boolean") return null;
  const text = [name, cuisine, flavor, ...(steps as string[])].join(" ");
  if (BLOCKLIST.test(text)) return null;
  return { name, emoji, cuisine, method: method as Method, steps: steps as string[], flavor, is_dubious };
}

/** Amounts are only sent for portions above normal, so a plain pot reads exactly as it did before portions existed. */
function promptInput(items: PotItem[], variant: number) {
  const amounts = Object.fromEntries(items.filter((i) => i.qty > 1).map((i) => [i.id, i.qty]));
  return {
    ingredients: items.map((i) => i.id),
    ...(Object.keys(amounts).length ? { amounts } : {}),
    variant,
  };
}

async function generate(items: PotItem[], variant: number): Promise<Draft | "error"> {
  const anthropic = new Anthropic();
  try {
    const res = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low", format: { type: "json_schema", schema: DISH_SCHEMA } },
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: JSON.stringify(promptInput(items, variant)) }],
    });
    // A refusal or a truncated answer becomes a (cached) Kitchen Disaster rather than an error.
    if (res.stop_reason !== "end_turn") return disaster(items);
    const block = res.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") return disaster(items);
    try {
      return validate(JSON.parse(block.text)) ?? disaster(items);
    } catch {
      return disaster(items);
    }
  } catch (err) {
    console.error("simmer: generation failed", err instanceof Error ? err.message : err);
    return "error";
  }
}

export function toDish(row: DishRow): Dish {
  const items = parseKey(row.combo_key);
  return {
    id: row.id,
    comboKey: row.combo_key,
    variant: row.variant,
    name: row.name,
    emoji: row.emoji,
    cuisine: row.cuisine,
    method: row.method,
    steps: row.steps,
    flavor: row.flavor,
    isDubious: row.is_dubious,
    stats: computeStats(items, row.method, row.is_dubious, row.variant),
  };
}

const HOURLY_LIMIT = Number(process.env.CRAFT_HOURLY_LIMIT_PER_IP ?? 20);
const DAILY_CAP = Number(process.env.CRAFT_DAILY_AI_CAP ?? 2000);

/** Only uncached generations are counted, so replaying known dishes is free. */
async function underLimits(ipHash: string): Promise<"ok" | "rate_limited" | "kitchen_closed"> {
  const db = supabaseAdmin();
  const day = await db.rpc("craft_hit", { p_bucket: "global:day", p_window_seconds: 86400 });
  if (day.error) throw day.error;
  if ((day.data as number) > DAILY_CAP) return "kitchen_closed";
  const hour = await db.rpc("craft_hit", { p_bucket: `ip:${ipHash}`, p_window_seconds: 3600 });
  if (hour.error) throw hour.error;
  if ((hour.data as number) > HOURLY_LIMIT) return "rate_limited";
  return "ok";
}

async function recordDiscovery(dishId: string, playerId: string | null): Promise<boolean> {
  if (!playerId) return false;
  const db = supabaseAdmin();
  const { count } = await db
    .from("craft_discoveries")
    .select("dish_id", { count: "exact", head: true })
    .eq("dish_id", dishId);
  const first = (count ?? 0) === 0;
  // Ignore duplicates: re-cooking a dish you already found changes nothing.
  const { error } = await db
    .from("craft_discoveries")
    .upsert({ dish_id: dishId, player_id: playerId, first }, { onConflict: "dish_id,player_id", ignoreDuplicates: true });
  return !error && first;
}

export async function cook(
  items: PotItem[],
  variant: number,
  playerId: string | null,
  ipHash: string,
): Promise<CookResponse> {
  const key = comboKey(items);
  const db = supabaseAdmin();

  const found = await db.from("craft_dishes").select("*").eq("combo_key", key).eq("variant", variant).maybeSingle();
  if (found.error) throw found.error;
  let row = found.data as DishRow | null;

  if (!row) {
    const limit = await underLimits(ipHash);
    if (limit === "rate_limited") {
      return { ok: false, error: "rate_limited", message: "You're cooking too fast. Give the kitchen a minute." };
    }
    if (limit === "kitchen_closed") {
      return { ok: false, error: "kitchen_closed", message: "The kitchen is closed for today. Known dishes still work." };
    }
    const draft = await generate(items, variant);
    if (draft === "error") {
      return { ok: false, error: "server_error", message: "The chef dropped the pan. Try again in a moment." };
    }
    // Concurrent first-cooks race: the unique key keeps the winner, everyone reads it back.
    await db
      .from("craft_dishes")
      .upsert(
        { ...draft, combo_key: key, variant, prompt_version: PROMPT_VERSION },
        { onConflict: "combo_key,variant", ignoreDuplicates: true },
      );
    const stored = await db.from("craft_dishes").select("*").eq("combo_key", key).eq("variant", variant).single();
    if (stored.error) throw stored.error;
    row = stored.data as DishRow;
  }

  const firstDiscovery = await recordDiscovery(row.id, playerId);
  return { ok: true, dish: toDish(row), firstDiscovery };
}

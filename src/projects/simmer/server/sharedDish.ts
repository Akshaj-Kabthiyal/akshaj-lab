import "server-only";
import { cacheLife } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";
import { parseSlug } from "../share";
import type { Dish } from "../types";
import { toDish, type DishRow } from "./cook";

/**
 * A cooked dish by its share slug. Read-only: never calls the AI, and returns
 * null for anything that was not already cooked, so made-up links cost one
 * small lookup and nothing else. No player data is read.
 */
export async function getSharedDish(slug: string): Promise<Dish | null> {
  "use cache";
  // A cooked dish never changes, so keep it for days and spare the database.
  cacheLife("days");
  const parsed = parseSlug(slug);
  if (!parsed) return null;
  const { data, error } = await supabaseAdmin()
    .from("craft_dishes")
    .select("*")
    .eq("combo_key", parsed.key)
    .eq("variant", parsed.variant)
    .maybeSingle();
  if (error || !data) return null;
  return toDish(data as DishRow);
}

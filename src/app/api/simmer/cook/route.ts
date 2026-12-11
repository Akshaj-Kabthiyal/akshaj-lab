import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { parseCombo } from "@/projects/simmer/comboKey";
import { MAX_VARIANTS } from "@/projects/simmer/ingredients";
import { cook } from "@/projects/simmer/server/cook";
import type { CookResponse } from "@/projects/simmer/types";

const MAX_BODY_BYTES = 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(error: Extract<CookResponse, { ok: false }>["error"], message: string, status: number) {
  return NextResponse.json({ ok: false, error, message } satisfies CookResponse, { status });
}

export async function POST(req: NextRequest) {
  // Browsers always send Origin on cross-site POSTs, so a mismatch means another
  // site is driving this endpoint from a visitor's browser. Non-browser clients
  // (no Origin) fall through to the rate limits.
  const origin = req.headers.get("origin");
  if (origin) {
    let host: string | null = null;
    try {
      host = new URL(origin).host;
    } catch {}
    if (host !== req.headers.get("host")) return fail("bad_input", "Not allowed from here.", 403);
  }

  // Cap the body before reading it: the only valid payload is a few short ids.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return fail("bad_input", "That request was too big.", 413);
  const text = await req.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) return fail("bad_input", "That request was too big.", 413);

  let body: { ingredients?: unknown; variant?: unknown; playerId?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return fail("bad_input", "That didn't look like a pot.", 400);
  }

  const items = parseCombo(body.ingredients);
  const variant = Number(body.variant ?? 1);
  if (!items || !Number.isInteger(variant) || variant < 1 || variant > MAX_VARIANTS) {
    return fail("bad_input", "Pick between one and five foods from the counter.", 400);
  }
  const playerId = typeof body.playerId === "string" && UUID.test(body.playerId) ? body.playerId : null;

  // IPs are salted and hashed before they touch the database.
  // x-real-ip is set by the platform (Vercel). The first x-forwarded-for entry is
  // client-controlled and spoofable, so the fallback takes the last (proxy-added) one.
  const forwarded = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  const ip = req.headers.get("x-real-ip")?.trim() || forwarded || "unknown";
  const ipHash = createHash("sha256")
    .update(`${process.env.CRAFT_IP_SALT ?? ""}${ip}`)
    .digest("hex")
    .slice(0, 32);

  try {
    const result = await cook(items, variant, playerId, ipHash);
    const status = result.ok ? 200 : result.error === "server_error" ? 502 : 429;
    return NextResponse.json(result, { status });
  } catch (err) {
    console.error("simmer: cook failed", err instanceof Error ? err.message : err);
    return fail("server_error", "The kitchen is having a moment. Try again shortly.", 500);
  }
}

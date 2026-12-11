import { ingredientLines, type Units } from "./measures";
import type { Dish } from "./types";

const W = 1080;
const H = 1350;
const GRADE_COLOR: Record<string, string> = { A: "#5f9b4a", B: "#9bb23c", C: "#e9b949", D: "#e08a3c", E: "#cc5a4c" };

const cssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the portrait share card (4:5) on a canvas, no libraries. */
export async function renderShareCard(dish: Dish, units: Units, firstDiscovery: boolean): Promise<Blob> {
  const serif = cssVar("--font-instrument", "Georgia, serif");
  const sans = cssVar("--font-instrument-sans", "system-ui, sans-serif");
  const display = cssVar("--font-unbounded", "system-ui, sans-serif");
  await Promise.all([
    document.fonts.load(`400 60px ${serif}`),
    document.fonts.load(`400 30px ${sans}`),
    document.fonts.load(`600 30px ${sans}`),
    document.fonts.load(`500 30px ${display}`),
  ]).catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");

  // the cottage wall, lit by the fire
  ctx.fillStyle = "#1f1510";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 260, 40, W / 2, 260, 760);
  glow.addColorStop(0, "rgba(240,138,60,0.45)");
  glow.addColorStop(1, "rgba(240,138,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // the recipe card
  const cx = 70;
  const cy = 90;
  const cw = W - 140;
  const ch = H - 250;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#f3e6c8";
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 14);
  ctx.fill();
  ctx.restore();

  const ink = "#3a281b";
  const dim = "#6e5a47";
  const pad = 64;
  ctx.textBaseline = "alphabetic";

  // emoji + grade seal
  ctx.font = "150px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.fillText(dish.emoji, cx + pad, cy + 200);
  const sealX = cx + cw - pad - 62;
  ctx.fillStyle = GRADE_COLOR[dish.stats.grade] ?? "#e9b949";
  ctx.beginPath();
  ctx.arc(sealX, cy + 140, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1f1510";
  ctx.font = `500 64px ${display}`;
  ctx.textAlign = "center";
  ctx.fillText(dish.stats.grade, sealX, cy + 163);

  // name
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  let size = 84;
  ctx.font = `400 ${size}px ${serif}`;
  while (size > 52 && wrap(ctx, dish.name, cw - pad * 2).length > 2) {
    size -= 6;
    ctx.font = `400 ${size}px ${serif}`;
  }
  let y = cy + 300;
  for (const line of wrap(ctx, dish.name, cw - pad * 2).slice(0, 2)) {
    ctx.fillText(line, cx + pad, y);
    y += size * 1.05;
  }
  ctx.font = `400 32px ${sans}`;
  ctx.fillStyle = dim;
  const meta = dish.isDubious ? "Kitchen Disaster" : `${dish.cuisine} · ${dish.method}`;
  ctx.fillText(firstDiscovery ? `${meta}  ·  First discovery` : meta, cx + pad, y + 8);
  y += 70;

  // ingredients
  if (!dish.isDubious) {
    ctx.strokeStyle = "rgba(58,40,27,0.25)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    for (const l of ingredientLines(dish.comboKey, units)) {
      ctx.beginPath();
      ctx.moveTo(cx + pad, y);
      ctx.lineTo(cx + cw - pad, y);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.textAlign = "left";
      ctx.font = `400 36px ${sans}`;
      ctx.fillText(l.name, cx + pad, y + 56);
      ctx.textAlign = "right";
      ctx.font = `600 36px ${sans}`;
      ctx.fillText(l.amount, cx + cw - pad, y + 56);
      y += 78;
    }
    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.fillStyle = dim;
    ctx.font = `400 28px ${sans}`;
    ctx.fillText("Serves 2", cx + pad, y + 44);
  } else {
    ctx.fillStyle = ink;
    ctx.font = `400 italic 40px ${serif}`;
    for (const line of wrap(ctx, dish.flavor, cw - pad * 2).slice(0, 4)) {
      ctx.fillText(line, cx + pad, y + 40);
      y += 54;
    }
  }

  // footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#f08a3c";
  ctx.font = `500 40px ${display}`;
  ctx.fillText("Simmer", W / 2, H - 100);
  ctx.fillStyle = "#c4b296";
  ctx.font = `400 28px ${sans}`;
  ctx.fillText(`${location.host}/simmer`, W / 2, H - 56);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"),
  );
}

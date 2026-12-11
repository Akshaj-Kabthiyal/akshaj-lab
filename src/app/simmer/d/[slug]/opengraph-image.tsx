import { ImageResponse } from "next/og";
import { getSharedDish } from "@/projects/simmer/server/sharedDish";

export const alt = "A dish cooked in Simmer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GRADE_COLOR: Record<string, string> = { A: "#5f9b4a", B: "#9bb23c", C: "#e9b949", D: "#e08a3c", E: "#cc5a4c" };

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const dish = await getSharedDish((await params).slug);
  const name = dish?.name ?? "Simmer";
  const meta = dish ? (dish.isDubious ? "Kitchen Disaster" : `${dish.cuisine} · ${dish.method}`) : "Drop food in the pot";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: 70,
          background: "linear-gradient(135deg, #2a1a10 0%, #150e0a 70%)",
          color: "#f3e6c8",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            height: "100%",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 34, color: "#f08a3c", letterSpacing: 4 }}>SIMMER</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: name.length > 24 ? 74 : 92, lineHeight: 1.05, fontWeight: 700 }}>{name}</div>
            <div style={{ display: "flex", fontSize: 38, marginTop: 20, color: "#c4b296" }}>{meta}</div>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#c4b296" }}>Drop food in the pot. See what you cook.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 380 }}>
          <div style={{ display: "flex", fontSize: 230 }}>{dish?.emoji ?? "🍲"}</div>
          {dish && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 110,
                height: 110,
                marginTop: 10,
                borderRadius: 999,
                background: GRADE_COLOR[dish.stats.grade] ?? "#e9b949",
                color: "#1f1510",
                fontSize: 64,
                fontWeight: 700,
              }}
            >
              {dish.stats.grade}
            </div>
          )}
        </div>
      </div>
    ),
    size,
  );
}

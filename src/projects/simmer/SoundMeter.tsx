"use client";

import { useRef, useState } from "react";
import { setVolume, sfx, useVolume } from "./sound";

const BARS = 8;

/**
 * Top-right volume control. Just a speaker button until you click it; then the
 * speaker slides left and the rising bars open up in the space it leaves. A transparent range input sits over the
 * bars, so mouse, touch, arrow keys and screen readers all work natively.
 * Drag to the far left (0 bars) to mute. Closes on Escape or when focus leaves.
 */
export function SoundMeter() {
  const volume = useVolume();
  const [open, setOpen] = useState(false);
  const lastBlip = useRef(0);
  const lit = Math.round(volume * BARS);
  const pct = Math.round(volume * 100);

  return (
    <div
      className="simmer-sound"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="simmer-sound-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label="Sound volume"
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4Z" fill="currentColor" fillOpacity="0.25" />
          {volume === 0 ? (
            <path d="M17 9 L22 15 M22 9 L17 15" />
          ) : (
            <>
              <path d="M16.5 9.5 C17.8 10.8 17.8 13.2 16.5 14.5" />
              {volume > 0.45 && <path d="M19 7 C21.6 9.8 21.6 14.2 19 17" />}
            </>
          )}
        </svg>
      </button>
      <div className="simmer-meter" data-lit={lit} data-open={open || undefined} aria-hidden={!open}>
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} data-on={i < lit || undefined} style={{ height: `${28 + (i / (BARS - 1)) * 72}%` }} />
        ))}
        <input
          type="range"
          min={0}
          max={BARS}
          step={1}
          value={lit}
          tabIndex={open ? 0 : -1}
          aria-label="Volume"
          aria-valuetext={volume === 0 ? "Muted" : `${pct} percent`}
          onChange={(e) => {
            setVolume(Number(e.target.value) / BARS);
            // a little plop so you can hear the new level, not on every pixel of a drag
            const now = Date.now();
            if (now - lastBlip.current > 160) {
              lastBlip.current = now;
              sfx.plop();
            }
          }}
        />
      </div>
    </div>
  );
}

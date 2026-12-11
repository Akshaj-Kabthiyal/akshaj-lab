"use client";

import { useRef } from "react";
import { setVolume, sfx, toggleMute, useVolume } from "./sound";

const BARS = 8;

/**
 * A volume meter: a speaker button (mute / unmute) and a row of rising bars.
 * A transparent range input sits over the bars, so mouse, touch and arrow keys
 * all work natively and screen readers get a normal slider.
 */
export function SoundMeter() {
  const volume = useVolume();
  const lastBlip = useRef(0);
  const lit = Math.round(volume * BARS);
  const pct = Math.round(volume * 100);

  return (
    <div className="simmer-sound">
      <button
        type="button"
        className="simmer-sound-btn"
        onClick={toggleMute}
        aria-label={volume > 0 ? "Mute sound" : "Unmute sound"}
        aria-pressed={volume === 0}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

      <div className="simmer-meter" data-lit={lit}>
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} data-on={i < lit || undefined} style={{ height: `${28 + (i / (BARS - 1)) * 72}%` }} />
        ))}
        <input
          type="range"
          min={0}
          max={BARS}
          step={1}
          value={lit}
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

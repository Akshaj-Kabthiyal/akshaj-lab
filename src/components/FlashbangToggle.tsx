"use client";

import { useEffect, useRef } from "react";

const FLASHBANG = "/sounds/flashbang.mp3";
const PLANKTON = "/sounds/plankton.mp3";
const PLANKTON_IMG = "/images/plankton.jpg";
/** Chance of the rare sound. 4 in 5 clicks get the flashbang. */
const FALLBACK_MS = 7000;
const PLANKTON_ODDS = 1 / 5;
// Per-clip volume: the flashbang file is much quieter than the Plankton one, so it needs more headroom.
const BANG_VOLUME = 0.9;
const PLANKTON_VOLUME = 0.42;

/**
 * "Light mode" button. The site is dark-only, so clicking it flashbangs the
 * screen white (with a sound), then slowly fades back to the dark theme.
 * Implemented as a transient overlay (Web Animations API) so it works on
 * every page without touching each project's styles.
 *
 * Photosensitivity: with prefers-reduced-motion the full-white flash is
 * replaced by a dim, short fade, and no sound plays.
 */
export function FlashbangToggle() {
  const busy = useRef(false);
  const picture = useRef<HTMLImageElement | null>(null);
  const sounds = useRef<{ bang: HTMLAudioElement; plankton: HTMLAudioElement } | null>(null);

  // Preload so the sound starts the instant the screen goes white.
  useEffect(() => {
    const load = (src: string, volume: number) => {
      const a = new Audio(src);
      a.preload = "auto";
      a.volume = volume;
      return a;
    };
    // Decode ahead of time so the picture is ready to paint the instant the flash starts.
    const img = new Image();
    img.src = PLANKTON_IMG;
    img.decode().catch(() => {});
    picture.current = img;
    sounds.current = { bang: load(FLASHBANG, BANG_VOLUME), plankton: load(PLANKTON, PLANKTON_VOLUME) };
  }, []);

  function flash() {
    if (busy.current) return;
    busy.current = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlay = document.createElement("div");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#fff;opacity:0";
    document.body.appendChild(overlay);

    // The flash lasts exactly as long as the clip. Falls back to 7s if metadata has not loaded.
    let duration = reduced ? 1200 : FALLBACK_MS;
    let extra: HTMLElement | null = null; // the Plankton picture layer, if any

    if (!reduced && sounds.current) {
      const isPlankton = Math.random() < PLANKTON_ODDS;
      const audio = isPlankton ? sounds.current.plankton : sounds.current.bang;
      if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration * 1000;
      if (isPlankton) {
        // Its own full-screen layer above the white, so it stays fully visible while the white fades
        // underneath, then fades out itself near the end. Slowly zooms out.
        const layer = document.createElement("div");
        layer.setAttribute("aria-hidden", "true");
        layer.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;background:#fff";
        const img = (picture.current?.cloneNode() as HTMLImageElement | undefined) ?? new Image();
        if (!img.src) img.src = PLANKTON_IMG;
        img.alt = "";
        img.style.cssText = "display:block;width:100%;height:100%;max-width:none;object-fit:cover;transform-origin:center";
        layer.appendChild(img);
        document.body.appendChild(layer);
        extra = layer;
        img.animate([{ transform: "scale(1.8)" }, { transform: "scale(1)" }], { duration, easing: "ease-out", fill: "forwards" });
        layer.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration, easing: "linear", fill: "forwards" });
      }
      audio.currentTime = 0;
      audio.play().catch((e) => console.warn("flashbang audio failed", e)); // must not break the flash
    }

    const keyframes: Keyframe[] = reduced
      ? [{ opacity: 0.3 }, { opacity: 0 }]
      : [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.12 }, // blinded
          { opacity: 0.55, offset: 0.4 },
          { opacity: 0, offset: 1 }, // eyes recover, dark again
        ];
    const anim = overlay.animate(keyframes, {
      duration,
      easing: "ease-out",
      fill: "forwards",
    });
    anim.onfinish = anim.oncancel = () => {
      overlay.remove();
      extra?.remove();
      busy.current = false;
    };
  }

  return (
    <button
      type="button"
      onClick={flash}
      aria-label="Switch to light mode"
      title="Light mode"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}

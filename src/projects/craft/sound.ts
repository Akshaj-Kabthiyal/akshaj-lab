import { useSyncExternalStore } from "react";
import type { Grade } from "./types";

/*
 * Simmer's sound, synthesized with the Web Audio API: no samples, no
 * dependency. It is OFF until the player turns it on (the choice is kept in
 * localStorage), and the AudioContext is only created from a click or key
 * press, which is what browsers require anyway.
 */

const KEY = "simmer-sound";
const listeners = new Set<() => void>();
let on = false;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

if (typeof window !== "undefined") {
  try {
    on = window.localStorage.getItem(KEY) === "on";
  } catch {
    /* storage blocked: stay off */
  }
}

export function setSoundOn(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    /* ignore */
  }
  if (next) void audio()?.resume();
  listeners.forEach((l) => l());
}

/** Reactive on/off flag for the toggle button. Server render is always "off". */
export function useSoundOn() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => on,
    () => false,
  );
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/** A sine blip with a pitch glide and an exponential fade. */
function blip(c: AudioContext, at: number, from: number, to: number, dur: number, peak: number, type: OscillatorType = "sine") {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(master!);
  o.start(at);
  o.stop(at + dur + 0.05);
}

const NOTE = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5 };

export const sfx = {
  /** Food landing in the broth. `delay` lines it up with the flight. */
  plop(delay = 0) {
    if (!on) return;
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delay;
    blip(c, t, 520, 170, 0.14, 0.32);
    blip(c, t + 0.03, 900, 330, 0.08, 0.12);
  },

  /** Soft click for taking food out or emptying the pot. */
  tick() {
    if (!on) return;
    const c = audio();
    if (!c) return;
    blip(c, c.currentTime, 340, 220, 0.07, 0.14, "triangle");
  },

  /** Simmering hiss while cooking. Returns a function that fades it out. */
  sizzle() {
    if (!on) return () => {};
    const c = audio();
    if (!c) return () => {};
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 2);
    src.loop = true;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3800;
    band.Q.value = 0.7;
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.35);
    // a slow wobble in loudness so it crackles instead of hissing flatly
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 7;
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(band).connect(g).connect(master!);
    src.start(t);
    lfo.start(t);
    return () => {
      const n = c.currentTime;
      g.gain.cancelScheduledValues(n);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 0.25);
      src.stop(n + 0.3);
      lfo.stop(n + 0.3);
    };
  },

  /** The reveal: a brighter run for a better grade, a low thud for a disaster. */
  chime(grade: Grade, special = false) {
    if (!on) return;
    const c = audio();
    if (!c) return;
    const t = c.currentTime + 0.35;
    if (grade === "E") {
      blip(c, t, 150, 62, 0.4, 0.3, "sawtooth");
      return;
    }
    const run =
      grade === "A" ? [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6] : grade === "B" ? [NOTE.C5, NOTE.E5, NOTE.G5] : [NOTE.C5, NOTE.E5];
    run.forEach((f, i) => blip(c, t + i * 0.09, f, f * 0.998, 0.55, 0.2));
    if (special) blip(c, t + run.length * 0.09, NOTE.E6, NOTE.E6, 0.8, 0.14);
  },
};

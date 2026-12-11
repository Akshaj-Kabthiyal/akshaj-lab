import { useSyncExternalStore } from "react";
import type { Grade } from "./types";

/*
 * Simmer's sound, synthesized with the Web Audio API: no samples, no
 * dependency. Volume defaults to 40% and is kept in localStorage. Browsers
 * only let audio play after a click or key press, so the context wakes on the
 * player's first interaction. Sound effects and the ambient fire share one
 * master volume.
 */

const KEY = "simmer-volume";
const listeners = new Set<() => void>();
const DEFAULT_VOLUME = 0.4;
let volume = DEFAULT_VOLUME;
let lastAudible = DEFAULT_VOLUME;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

if (typeof window !== "undefined") {
  try {
    const raw = window.localStorage.getItem(KEY);
    const v = raw === null ? NaN : Number(raw);
    // A saved 0 means the player muted it on purpose, so keep it.
    if (Number.isFinite(v)) volume = Math.max(0, Math.min(1, v));
  } catch {
    /* storage blocked: use the default */
  }
  if (volume > 0) lastAudible = volume;
}

/** Volume 0..1. Squared so the slider feels even to the ear. */
export function setVolume(next: number) {
  volume = Math.max(0, Math.min(1, next));
  if (volume > 0) lastAudible = volume;
  try {
    window.localStorage.setItem(KEY, String(volume));
  } catch {
    /* ignore */
  }
  if (volume > 0) {
    audio();
    startAmbient();
  } else {
    stopAmbient();
  }
  if (master && ctx) master.gain.setTargetAtTime(volume * volume, ctx.currentTime, 0.03);
  listeners.forEach((l) => l());
}

/** Mute, or bring back the last volume the player had. */
export function toggleMute() {
  setVolume(volume > 0 ? 0 : lastAudible);
}

/** Reactive volume for the meter. The server render uses the default. */
export function useVolume() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => volume,
    () => DEFAULT_VOLUME,
  );
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = volume * volume;
    master.connect(ctx.destination);
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else if (volume > 0) void ctx.resume();
    });
  }
  if (ctx.state === "suspended" && volume > 0 && !document.hidden) void ctx.resume();
  return ctx;
}

/*
 * Ambient: a low fire rumble, random crackle pops and a faint draught. Starts
 * when the Kitchen mounts (it stays suspended until the first click or key
 * press) and stops when the player leaves or turns the volume to 0.
 */
let ambient: { stop: () => void } | null = null;

export function startAmbient() {
  if (ambient || volume <= 0 || typeof window === "undefined") return;
  const c = audio();
  if (!c || !master) return;
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, c.currentTime);
  out.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 1.5);
  out.connect(master);

  // rumble: looped noise through a low-pass, swelling slowly
  const rumble = c.createBufferSource();
  rumble.buffer = noiseBuffer(c, 4);
  rumble.loop = true;
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 240;
  const rumbleGain = c.createGain();
  rumbleGain.gain.value = 0.22;
  const swell = c.createOscillator();
  const swellGain = c.createGain();
  swell.frequency.value = 0.18;
  swellGain.gain.value = 0.06;
  swell.connect(swellGain).connect(rumbleGain.gain);
  rumble.connect(low).connect(rumbleGain).connect(out);

  // draught: very quiet band-passed noise drifting in and out
  const wind = c.createBufferSource();
  wind.buffer = noiseBuffer(c, 4);
  wind.loop = true;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 520;
  band.Q.value = 0.8;
  const windGain = c.createGain();
  windGain.gain.value = 0.025;
  const drift = c.createOscillator();
  const driftGain = c.createGain();
  drift.frequency.value = 0.07;
  driftGain.gain.value = 0.02;
  drift.connect(driftGain).connect(windGain.gain);
  wind.connect(band).connect(windGain).connect(out);

  const t = c.currentTime;
  rumble.start(t);
  swell.start(t);
  wind.start(t);
  drift.start(t);

  // crackle: short bright noise pops at irregular gaps
  let timer = 0;
  const pop = () => {
    if (c.state === "running") {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, 0.05);
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1400 + Math.random() * 2400;
      const g = c.createGain();
      const at = c.currentTime;
      const peak = 0.04 + Math.random() * 0.2;
      g.gain.setValueAtTime(peak, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.012 + Math.random() * 0.03);
      src.connect(hp).connect(g).connect(out);
      src.start(at);
    }
    timer = window.setTimeout(pop, 70 + Math.random() * Math.random() * 900);
  };
  pop();

  ambient = {
    stop() {
      window.clearTimeout(timer);
      const n = c.currentTime;
      out.gain.cancelScheduledValues(n);
      out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), n);
      out.gain.exponentialRampToValueAtTime(0.0001, n + 0.4);
      for (const node of [rumble, wind, swell, drift]) node.stop(n + 0.45);
    },
  };
}

/**
 * Call when the Kitchen mounts. Starts the ambience if the player left the
 * volume up, wakes the context on their first click or key press, and returns
 * a cleanup that silences everything when they leave the page.
 */
export function enterKitchen() {
  startAmbient();
  const wake = () => {
    if (volume > 0) {
      audio();
      startAmbient();
    }
  };
  window.addEventListener("pointerdown", wake);
  window.addEventListener("keydown", wake);
  return () => {
    window.removeEventListener("pointerdown", wake);
    window.removeEventListener("keydown", wake);
    stopAmbient();
  };
}

export function stopAmbient() {
  ambient?.stop();
  ambient = null;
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
    if (volume <= 0) return;
    const c = audio();
    if (!c) return;
    const t = c.currentTime + delay;
    blip(c, t, 520, 170, 0.14, 0.32);
    blip(c, t + 0.03, 900, 330, 0.08, 0.12);
  },

  /** Soft click for taking food out or emptying the pot. */
  tick() {
    if (volume <= 0) return;
    const c = audio();
    if (!c) return;
    blip(c, c.currentTime, 340, 220, 0.07, 0.14, "triangle");
  },

  /** Simmering hiss while cooking. Returns a function that fades it out. */
  sizzle() {
    if (volume <= 0) return () => {};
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
    if (volume <= 0) return;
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

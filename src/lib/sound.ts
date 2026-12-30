"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "irza-sound";
const CHANGE_EVENT = "irza:sound-change";

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let context: AudioContext | null = null;
let cachedEnabled: boolean | null = null;

function readStoredPreference(): boolean {
  try {
    // Sound is opt-in: only play after the visitor explicitly enables it.
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

/** Current sound preference (defaults to off). */
export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedEnabled === null) cachedEnabled = readStoredPreference();
  return cachedEnabled;
}

/** Persist the preference and unlock audio when turning it on. */
export function setSoundEnabled(next: boolean): void {
  cachedEnabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Storage can be blocked (private mode) — the in-memory value still works.
  }
  if (next) unlockAudio();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Create/resume the AudioContext. Must be called from a user gesture —
 * browsers block audio until the first click or keypress.
 */
export function unlockAudio(): void {
  if (typeof window === "undefined") return;
  const Ctor =
    window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
  if (!Ctor) return;
  if (!context) context = new Ctor();
  if (context.state === "suspended") void context.resume();
}

function activeContext(): AudioContext | null {
  if (!context || context.state !== "running" || !isSoundEnabled()) return null;
  return context;
}

/** Rolling shutter whoosh — band-passed noise sweeping upward. */
export function playShutter(): void {
  const ac = activeContext();
  if (!ac) return;

  const now = ac.currentTime;
  const duration = 1.15;
  const frames = Math.ceil(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;

  const noise = ac.createBufferSource();
  noise.buffer = buffer;

  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(240, now);
  band.frequency.exponentialRampToValueAtTime(2200, now + duration * 0.8);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(band).connect(gain).connect(ac.destination);
  noise.start(now);
  noise.stop(now + duration + 0.05);
}

/** Soft two-note chime for reveals. */
export function playChime(): void {
  const ac = activeContext();
  if (!ac) return;

  [523.25, 783.99].forEach((frequency, index) => {
    const start = ac.currentTime + index * 0.09;
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.1, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);

    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + 1);
  });
}

/** Tiny tick for button presses. */
export function playTick(): void {
  const ac = activeContext();
  if (!ac) return;

  const now = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1400, now);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** Reactive sound preference for UI toggles. */
export function useSoundPreference(): boolean {
  return useSyncExternalStore(subscribe, isSoundEnabled, () => false);
}

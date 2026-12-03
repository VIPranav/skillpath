import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'pathup_sound_muted';
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(STORAGE_KEY, String(Boolean(muted)));
    window.dispatchEvent(new CustomEvent('pathup:sound-change', { detail: Boolean(muted) }));
  } catch {
    // ignore storage errors
  }
}

function playTone(freq, duration = 0.12, type = 'sine', delay = 0, gainVal = 0.14) {
  if (isSoundMuted()) return;
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sound = {
  click() {
    playTone(520, 0.05, 'triangle', 0, 0.08);
  },
  correct() {
    playTone(523.25, 0.1, 'triangle', 0, 0.14);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.14);
    playTone(783.99, 0.2, 'sine', 0.16, 0.14);
  },
  wrong() {
    playTone(220, 0.14, 'sawtooth', 0, 0.08);
    playTone(175, 0.22, 'sawtooth', 0.12, 0.08);
  },
  celebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => playTone(n, 0.18, 'triangle', idx * 0.09, 0.14));
  },
  xp() {
    playTone(698.46, 0.08, 'sine', 0, 0.1);
    playTone(987.77, 0.14, 'sine', 0.07, 0.1);
  },
};

export function useSound() {
  const [muted, setMuted] = useState(isSoundMuted);

  useEffect(() => {
    const handler = (e) => setMuted(Boolean(e.detail));
    window.addEventListener('pathup:sound-change', handler);
    return () => window.removeEventListener('pathup:sound-change', handler);
  }, []);

  const toggleMute = useCallback(() => {
    const next = !isSoundMuted();
    setSoundMuted(next);
    setMuted(next);
  }, []);

  return { muted, toggleMute, sound };
}

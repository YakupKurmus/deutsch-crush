let ctx = null;
let musicTimer = null;
let musicStep = 0;

const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 659.25];

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(kind, settings, combo = 0) {
  if (!settings?.sfx) return;
  try {
    if (kind === 'select') {
      tone(520, 0.06, 'sine', 0.08);
    } else if (kind === 'swap') {
      tone(420, 0.08, 'triangle', 0.09);
      tone(560, 0.08, 'triangle', 0.08, 0.04);
    } else if (kind === 'match') {
      const base = 480 * Math.pow(1.08, Math.min(combo, 8));
      tone(base, 0.14, 'triangle', 0.12);
      tone(base * 1.25, 0.16, 'sine', 0.11, 0.05);
      tone(base * 1.5, 0.18, 'sine', 0.1, 0.1);
    } else if (kind === 'ice') {
      tone(1180, 0.09, 'sine', 0.1);
      tone(1560, 0.12, 'triangle', 0.09, 0.03);
    } else if (kind === 'concrete') {
      tone(140, 0.14, 'sawtooth', 0.12);
      tone(95, 0.16, 'square', 0.09, 0.04);
    } else if (kind === 'cage') {
      tone(780, 0.08, 'square', 0.07);
      tone(1040, 0.1, 'triangle', 0.08, 0.04);
    } else if (kind === 'rocket') {
      tone(320, 0.18, 'sawtooth', 0.09);
      tone(680, 0.2, 'triangle', 0.11, 0.06);
      tone(980, 0.16, 'sine', 0.1, 0.12);
    } else if (kind === 'chest') {
      [523, 659, 784, 1046].forEach((f, idx) => tone(f, 0.2, 'triangle', 0.12, idx * 0.06));
    } else if (kind === 'locked' || kind === 'wrong') {
      tone(220, 0.09, 'square', 0.08);
      tone(175, 0.11, 'square', 0.07, 0.06);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => tone(f, 0.24, 'triangle', 0.13, idx * 0.09));
    } else if (kind === 'star') {
      tone(880, 0.14, 'sine', 0.11);
      tone(1320, 0.18, 'sine', 0.1, 0.06);
    }
  } catch {
    // Ignore Web Audio errors on restricted devices.
  }
}

export function vibrate(pattern, settings) {
  if (!settings?.vibrate) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Ignore unsupported vibration.
  }
}

export function syncMusic(enabled) {
  if (!enabled) {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    return;
  }
  if (musicTimer) return;
  musicTimer = window.setInterval(() => {
    try {
      const freq = MELODY[musicStep % MELODY.length];
      musicStep++;
      tone(freq, 0.28, 'sine', 0.035);
    } catch {
      // Ignore audio errors.
    }
  }, 420);
}

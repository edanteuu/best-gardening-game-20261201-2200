// sound-effects.js — every sound is a small WebAudio oscillator phrase, generated live:
// a soft pop for planting, a splash for watering, a chime for harvest, a ding for coins.

let audioContext = null;
let muted = false;

function ensureContext() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone({ frequency, endFrequency, type = 'sine', duration = 0.15, volume = 0.16, delay = 0 }) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export const SoundEffects = {
  plant() { tone({ frequency: 320, endFrequency: 90, type: 'triangle', duration: 0.12, volume: 0.2 }); },
  water() {
    tone({ frequency: 900, endFrequency: 300, type: 'sine', duration: 0.22, volume: 0.1 });
    tone({ frequency: 1400, endFrequency: 500, type: 'sine', duration: 0.18, volume: 0.06, delay: 0.05 });
  },
  harvest() {
    tone({ frequency: 660, duration: 0.1, volume: 0.14 });
    tone({ frequency: 880, duration: 0.12, volume: 0.14, delay: 0.07 });
    tone({ frequency: 1320, duration: 0.16, volume: 0.12, delay: 0.14 });
  },
  coin() { tone({ frequency: 1560, duration: 0.09, type: 'square', volume: 0.07 }); tone({ frequency: 2090, duration: 0.14, type: 'square', volume: 0.06, delay: 0.06 }); },
  hoe() { tone({ frequency: 180, endFrequency: 70, type: 'triangle', duration: 0.1, volume: 0.18 }); },
  refill() { tone({ frequency: 500, endFrequency: 1000, duration: 0.25, volume: 0.1 }); },
  denied() { tone({ frequency: 160, type: 'square', duration: 0.12, volume: 0.08 }); },
  dayEnd() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ frequency: f, duration: 0.22, volume: 0.12, delay: i * 0.11 }));
  },
  festival() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone({ frequency: f, duration: 0.3, volume: 0.13, delay: i * 0.13 }));
  },
};

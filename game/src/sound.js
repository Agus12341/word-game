// sound.js - tiny WebAudio beeps, made on the spot. No audio files, and
// every call is guarded so a browser without WebAudio just stays silent.

let ctx = null;

function tone(freq, ms, type = 'sine', gain = 0.06, when = 0) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + ms / 1000 + 0.02);
  } catch {
    // No audio available: the game carries on without it.
  }
}

export const sound = {
  correct() {
    tone(660, 90, 'sine');
  },
  wrong() {
    tone(160, 160, 'sawtooth', 0.05);
  },
  completed() {
    tone(523, 90, 'sine');
    tone(784, 120, 'sine', 0.06, 0.09);
  },
  start() {
    tone(440, 80, 'triangle');
    tone(587, 100, 'triangle', 0.06, 0.08);
  },
};

// Tiny WebAudio synth: every sound is generated, no audio files are loaded.
let ctx = null;

export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function scanPing() { tone(880, 0.5, 'sine', 0.08, 1760); }
export function thrustTick() { tone(72, 0.12, 'sawtooth', 0.025, 54); }
export function landingThud() { tone(120, 0.35, 'triangle', 0.12, 48); }
export function discoveryChord() {
  tone(523, 0.6, 'sine', 0.09);
  setTimeout(() => tone(784, 0.7, 'sine', 0.09), 120);
  setTimeout(() => tone(1046, 0.9, 'sine', 0.08), 240);
}
export function warningBuzz() { tone(196, 0.3, 'square', 0.05, 147); }
export function upgradeChime() { tone(659, 0.35, 'triangle', 0.09, 988); }

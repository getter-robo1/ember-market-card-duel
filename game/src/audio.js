// Tiny synthesized market sounds: card snaps, coin clinks, a soft
// gamelan-ish pluck for combos. No audio files, nothing to download.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playSnap(muted) {
  if (muted) return;
  tone(620, 0.09, "triangle", 0.07, 240);
}
export function playCoin(muted) {
  if (muted) return;
  tone(1320, 0.12, "square", 0.03);
  setTimeout(() => tone(1760, 0.16, "square", 0.03), 60);
}
export function playHit(muted) {
  if (muted) return;
  tone(150, 0.22, "sawtooth", 0.06, 70);
}
export function playCombo(muted) {
  if (muted) return;
  [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.28, "triangle", 0.07), i * 85));
}
export function playFanfare(muted) {
  if (muted) return;
  [392, 523, 659, 784, 1046, 1318].forEach((f, i) =>
    setTimeout(() => tone(f, 0.5, "triangle", 0.08), i * 130));
}
export function playThud(muted) {
  if (muted) return;
  tone(110, 0.5, "sine", 0.1, 55);
}

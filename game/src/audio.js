// audio.js: every sound is synthesized live with WebAudio — no audio files, no network.
// A tiny synth: short blips for clicks, a pour, a meow, a radio tune and a win chime.

let context = null;
let muted = false;

/** Lazily create the AudioContext on the first user gesture, so autoplay rules stay happy. */
export function ensureAudio() {
  if (context === null) {
    // In a headless screenshot run there is no gesture yet: stay silent instead of
    // creating a context the browser will only warn about.
    const activated = !window.navigator.userActivation || window.navigator.userActivation.hasBeenActive;
    if (!activated) return null;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) context = new AudioContextClass();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') void context.resume();
  return context;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(when, frequency, duration, type, volume, slideTo) {
  if (!context || muted) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, when);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, when + duration);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.05);
}

function noiseBurst(when, duration, volume, lowpass) {
  if (!context || muted) return;
  const length = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  source.start(when);
}

function now() {
  return context ? context.currentTime : 0;
}

export function playClick() {
  ensureAudio();
  if (!context) return;
  tone(now(), 660, 0.07, 'triangle', 0.12);
}

export function playHover() {
  ensureAudio();
  if (!context) return;
  tone(now(), 880, 0.04, 'sine', 0.05);
}

export function playPickup() {
  ensureAudio();
  if (!context) return;
  const t = now();
  tone(t, 523, 0.09, 'triangle', 0.14);
  tone(t + 0.09, 784, 0.12, 'triangle', 0.14);
}

export function playUnlock() {
  ensureAudio();
  if (!context) return;
  const t = now();
  tone(t, 392, 0.08, 'square', 0.07);
  tone(t + 0.1, 587, 0.14, 'square', 0.07);
}

export function playPour() {
  ensureAudio();
  if (!context) return;
  const t = now();
  noiseBurst(t, 0.5, 0.16, 1200);
  tone(t + 0.05, 300, 0.4, 'sine', 0.05, 180);
}

export function playMeow() {
  ensureAudio();
  if (!context) return;
  const t = now();
  tone(t, 620, 0.35, 'sawtooth', 0.06, 940);
  tone(t + 0.38, 780, 0.22, 'sawtooth', 0.05, 520);
}

export function playRadioTune() {
  ensureAudio();
  if (!context) return;
  const t = now();
  const notes = [392, 440, 523, 587, 659, 587, 523, 440];
  notes.forEach((frequency, i) => tone(t + i * 0.16, frequency, 0.15, 'triangle', 0.09));
}

export function playServe() {
  ensureAudio();
  if (!context) return;
  const t = now();
  tone(t, 523, 0.1, 'triangle', 0.12);
  tone(t + 0.1, 659, 0.1, 'triangle', 0.12);
  tone(t + 0.2, 784, 0.18, 'triangle', 0.12);
}

export function playWinChime() {
  ensureAudio();
  if (!context) return;
  const t = now();
  [523, 659, 784, 1047].forEach((frequency, i) => tone(t + i * 0.14, frequency, 0.35, 'sine', 0.12));
  tone(t + 0.6, 1319, 0.5, 'sine', 0.08);
}

export function playDenied() {
  ensureAudio();
  if (!context) return;
  tone(now(), 180, 0.16, 'square', 0.06, 140);
}

/**
 * Lightweight Web Audio synthesizer for realistic, subtle paper-opening rustle
 * and whisper-soft ballpoint pen scratch sounds. Requires zero external files.
 */

let sharedCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const durationSec = 1.6;
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Pink-ish warm paper noise
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.18) * 0.9;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Gentle paper flap lift + crisp cotton envelope opening rustle */
export function playPaperOpenSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const buffer = getNoiseBuffer(ctx);

    // Flap unseal whisper
    const source1 = ctx.createBufferSource();
    source1.buffer = buffer;
    const filter1 = ctx.createBiquadFilter();
    filter1.type = 'bandpass';
    filter1.frequency.setValueAtTime(1150, now);
    filter1.frequency.exponentialRampToValueAtTime(2100, now + 0.28);
    filter1.Q.value = 1.4;

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.09, now + 0.07);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    source1.connect(filter1);
    filter1.connect(gain1);
    gain1.connect(ctx.destination);
    source1.start(now);
    source1.stop(now + 0.36);

    // Sheet sliding slowly out of envelope
    const slideStart = now + 0.28;
    const source2 = ctx.createBufferSource();
    source2.buffer = buffer;
    const filter2 = ctx.createBiquadFilter();
    filter2.type = 'bandpass';
    filter2.frequency.setValueAtTime(780, slideStart);
    filter2.frequency.exponentialRampToValueAtTime(1450, slideStart + 0.45);
    filter2.frequency.exponentialRampToValueAtTime(620, slideStart + 0.78);
    filter2.Q.value = 0.9;

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, slideStart);
    gain2.gain.linearRampToValueAtTime(0.065, slideStart + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.0001, slideStart + 0.82);

    source2.connect(filter2);
    filter2.connect(gain2);
    gain2.connect(ctx.destination);
    source2.start(slideStart, 0.35);
    source2.stop(slideStart + 0.85);
  } catch {
    // Ignore autoplay errors silently
  }
}

let lastScratchTime = 0;

/** Whisper-soft micro ballpoint pen grain tick on cotton paper */
export function playPenScratchSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Rate-limit to feel natural and never harsh
  if (now - lastScratchTime < 0.068) return;
  lastScratchTime = now;

  try {
    const buffer = getNoiseBuffer(ctx);
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2400 + Math.random() * 900;

    const gain = ctx.createGain();
    const peak = 0.011 + Math.random() * 0.007;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const offset = Math.random() * 1.1;
    source.start(now, offset, 0.05);
  } catch {
    // Ignore silently
  }
}

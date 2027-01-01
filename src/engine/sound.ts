// Synthesises short mechanical key clicks and subtle milestone chimes using Web Audio API (no external audio files)
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeySound(volumePercent: number, isError = false): void {
  if (volumePercent <= 0) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const duration = isError ? 0.045 : 0.024;
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const decay = Math.exp((-i / bufferSize) * (isError ? 6 : 10));
      data[i] = (Math.random() * 2 - 1) * decay;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isError ? 420 : 1350;
    filter.Q.value = isError ? 3.0 : 1.8;

    const gain = ctx.createGain();
    gain.gain.value = Math.min(0.4, (volumePercent / 100) * 0.32);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
  } catch {
    // Ignore audio context restrictions
  }
}

export type MilestoneSoundKind = 'combo' | 'badge' | 'mastered' | 'quiz-ok';

export function playMilestoneSound(
  volumePercent: number,
  kind: MilestoneSoundKind
): void {
  if (volumePercent <= 0) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const baseGain = Math.min(0.18, (volumePercent / 100) * 0.14);
    const notes =
      kind === 'badge'
        ? [523.25, 659.25, 783.99]
        : kind === 'mastered'
        ? [587.33, 880]
        : kind === 'quiz-ok'
        ? [659.25, 987.77]
        : [740];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const startTime = ctx.currentTime + idx * 0.065;
      const dur = kind === 'badge' ? 0.22 : 0.14;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(baseGain, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

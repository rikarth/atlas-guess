let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  delaySec = 0,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playGuessFeedbackSound(proximityPercentage: number, enabled: boolean): void {
  if (!enabled) return;
  // Higher pitch for closer guesses
  const baseFreq = 280 + (proximityPercentage / 100) * 320;
  playTone(baseFreq, 0.14, 0, 'triangle', 0.05);
}

export function playWinSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.16, 0, 'sine', 0.06);
  playTone(659.25, 0.16, 0.09, 'sine', 0.06);
  playTone(783.99, 0.28, 0.18, 'sine', 0.07);
}

export function playLoseSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(311.13, 0.2, 0, 'triangle', 0.05);
  playTone(233.08, 0.34, 0.15, 'triangle', 0.05);
}

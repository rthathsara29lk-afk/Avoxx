export const BACKGROUND_MUSIC_SRC =
  '/assets/aistudio/Warriyo_Mortals_feat_Laura_Brehm_Future_Trap_NCS_Copyright_Free_5d380c63.mp3';

export const MUSIC_ENABLED_STORAGE_KEY = 'ravindu-music-enabled';
export const MUSIC_VOLUME_STORAGE_KEY = 'ravindu-music-volume';
export const SFX_ENABLED_STORAGE_KEY = 'ravindu-sfx-enabled';

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.35;
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function parseStoredBoolean(
  raw: string | null | undefined,
  fallback: boolean,
): boolean {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return fallback;
}

export function parseStoredVolume(
  raw: string | null | undefined,
  fallback = 0.35,
): number {
  if (!raw) return clampVolume(fallback);
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? clampVolume(parsed) : clampVolume(fallback);
}

/** Boosted 200% click SFX gain multiplier */
export const CLICK_SFX_GAIN = 0.38;

let sharedAudioCtx: AudioContext | null = null;
let sharedCompressor: DynamicsCompressorNode | null = null;

function getAudioDestination(): {
  ctx: AudioContext;
  output: AudioNode;
} | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
    sharedCompressor = sharedAudioCtx.createDynamicsCompressor();
    sharedCompressor.threshold.setValueAtTime(-12, sharedAudioCtx.currentTime);
    sharedCompressor.knee.setValueAtTime(10, sharedAudioCtx.currentTime);
    sharedCompressor.ratio.setValueAtTime(8, sharedAudioCtx.currentTime);
    sharedCompressor.attack.setValueAtTime(0.002, sharedAudioCtx.currentTime);
    sharedCompressor.release.setValueAtTime(0.06, sharedAudioCtx.currentTime);
    sharedCompressor.connect(sharedAudioCtx.destination);
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore resume errors when blocked by autoplay policies
    });
  }
  return {
    ctx: sharedAudioCtx,
    output: sharedCompressor ?? sharedAudioCtx.destination,
  };
}

/**
 * Synthesizes a loud, punchy 200%-boosted UI click sound via the Web Audio API
 * with a compressor stage to keep the crisp snap clear without distortion.
 */
export function playClickSound(): void {
  try {
    const audio = getAudioDestination();
    if (!audio) return;

    const { ctx, output } = audio;
    const now = ctx.currentTime;

    // Primary sharp click transient
    const primaryOsc = ctx.createOscillator();
    const primaryGain = ctx.createGain();
    primaryOsc.type = 'triangle';
    primaryOsc.frequency.setValueAtTime(1180, now);
    primaryOsc.frequency.exponentialRampToValueAtTime(340, now + 0.065);

    primaryGain.gain.setValueAtTime(0.0001, now);
    primaryGain.gain.linearRampToValueAtTime(CLICK_SFX_GAIN, now + 0.004);
    primaryGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    primaryOsc.connect(primaryGain);
    primaryGain.connect(output);

    // Secondary punch harmonic for fuller 200% perceived loudness
    const punchOsc = ctx.createOscillator();
    const punchGain = ctx.createGain();
    punchOsc.type = 'sine';
    punchOsc.frequency.setValueAtTime(520, now);
    punchOsc.frequency.exponentialRampToValueAtTime(180, now + 0.07);

    punchGain.gain.setValueAtTime(0.0001, now);
    punchGain.gain.linearRampToValueAtTime(CLICK_SFX_GAIN * 0.75, now + 0.004);
    punchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    punchOsc.connect(punchGain);
    punchGain.connect(output);

    primaryOsc.start(now);
    primaryOsc.stop(now + 0.095);
    punchOsc.start(now);
    punchOsc.stop(now + 0.09);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}

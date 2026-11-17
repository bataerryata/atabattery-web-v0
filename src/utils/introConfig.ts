export type IntroAct = 1 | 2 | 3 | 4;
export type IntroPlaybackMode = 'video' | 'fallback-stage' | 'reduced-motion';

export interface IntroMediaConfig {
  /** Clean, watermark-free desktop MP4/WebM path (<= 5s), or null until provided */
  desktopVideoSrc: string | null;
  /** Lightweight watermark-free mobile MP4/WebM path (<= 5s), or null until provided */
  mobileVideoSrc: string | null;
  /** High-resolution watermark-free poster & fallback keyframe image */
  posterSrc: string;
  /** Hard maximum duration in milliseconds (strictly capped at 5000ms) */
  maxDurationMs: number;
}

export interface IntroMediaSelectionInput {
  isMobileViewport: boolean;
  prefersReducedMotion: boolean;
  videoFailed: boolean;
  config: IntroMediaConfig;
}

export interface IntroMediaSelectionResult {
  mode: IntroPlaybackMode;
  activeVideoSrc: string | null;
  posterSrc: string;
  maxDurationMs: number;
}

export const INTRO_MAX_DURATION_MS = 5000;

export const INTRO_TIMELINE_MS = {
  act2Start: 1000,
  act3Start: 2800,
  act4FadeStart: 4250,
  completeAt: 5000,
} as const;

export function selectIntroMedia({
  isMobileViewport,
  prefersReducedMotion,
  videoFailed,
  config,
}: IntroMediaSelectionInput): IntroMediaSelectionResult {
  const cappedDuration = Math.min(Math.max(1000, config.maxDurationMs), INTRO_MAX_DURATION_MS);

  if (prefersReducedMotion) {
    return {
      mode: 'reduced-motion',
      activeVideoSrc: null,
      posterSrc: config.posterSrc,
      maxDurationMs: cappedDuration,
    };
  }

  const candidateSrc = isMobileViewport
    ? config.mobileVideoSrc || config.desktopVideoSrc
    : config.desktopVideoSrc;

  if (!videoFailed && candidateSrc && candidateSrc.trim().length > 0) {
    return {
      mode: 'video',
      activeVideoSrc: candidateSrc,
      posterSrc: config.posterSrc,
      maxDurationMs: cappedDuration,
    };
  }

  return {
    mode: 'fallback-stage',
    activeVideoSrc: null,
    posterSrc: config.posterSrc,
    maxDurationMs: cappedDuration,
  };
}

export function getIntroActFromElapsed(elapsedMs: number): IntroAct {
  if (elapsedMs >= INTRO_TIMELINE_MS.act4FadeStart) return 4;
  if (elapsedMs >= INTRO_TIMELINE_MS.act3Start) return 3;
  if (elapsedMs >= INTRO_TIMELINE_MS.act2Start) return 2;
  return 1;
}

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, SkipForward, Volume2, VolumeX } from 'lucide-react';
import {
  BRAND_REGISTRY,
  INTRO_MEDIA,
  OFFICIAL_CONTACT,
  getBrandCodeSummary,
} from '../data/catalog';
import { selectIntroMedia, type IntroMediaConfig } from '../utils/introConfig';
import { BrandWordmark, OfficialAtaLogo } from './BrandMarks';

interface CinematicIntroProps {
  onComplete: () => void;
  mediaConfig?: IntroMediaConfig;
}

type IntroPhase = 'loading' | 'playing' | 'logo-reveal' | 'exiting';

/**
 * Pure video-only cinematic intro for ATA Battery.
 * Intentionally separated from functional guides, selectors, specs, or instructions:
 * - Starts pure obsidian black (#02070E) with zero static images or posters.
 * - Plays the 1080p MP4 cleanly across the viewport with object-fit: cover.
 * - Reveals the official ATA Battery identity and registered company brands dynamically.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  mediaConfig = INTRO_MEDIA,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );

  const [phase, setPhase] = useState<IntroPhase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'logo-reveal'
      : 'loading',
  );
  const [videoFrameReady, setVideoFrameReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoProgressPct, setVideoProgressPct] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const hasRevealedRef = useRef(false);
  const logoTimerRef = useRef<number | null>(null);
  const fadeOutTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (logoTimerRef.current !== null) {
      window.clearTimeout(logoTimerRef.current);
      logoTimerRef.current = null;
    }
    if (fadeOutTimerRef.current !== null) {
      window.clearTimeout(fadeOutTimerRef.current);
      fadeOutTimerRef.current = null;
    }
  };

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    onComplete();
  }, [onComplete]);

  const handleVideoFailure = useCallback(() => {
    if (completedRef.current) return;
    setVideoFailed(true);
    finishIntro();
  }, [finishIntro]);

  const startLogoEndSequence = useCallback(() => {
    if (completedRef.current || logoTimerRef.current !== null) return;
    setVideoProgressPct(100);
    setPhase('logo-reveal');

    logoTimerRef.current = window.setTimeout(() => {
      if (completedRef.current) return;
      setPhase('exiting');
      fadeOutTimerRef.current = window.setTimeout(() => {
        finishIntro();
      }, 360);
    }, 1150);
  }, [finishIntro]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        clearTimers();
        setPhase('logo-reveal');
      }
    };

    mobileMq.addEventListener('change', onMobileChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      mobileMq.removeEventListener('change', onMobileChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const media = useMemo(
    () =>
      selectIntroMedia({
        isMobileViewport,
        prefersReducedMotion,
        videoFailed,
        config: mediaConfig,
      }),
    [isMobileViewport, prefersReducedMotion, videoFailed, mediaConfig],
  );

  useEffect(() => {
    if (media.mode === 'skip-to-home') {
      finishIntro();
    }
  }, [media.mode, finishIntro]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      clearTimers();
    };
  }, [finishIntro]);

  const revealAndPlayFromFirstFrame = useCallback(() => {
    if (completedRef.current || hasRevealedRef.current) return;
    const el = videoRef.current;
    if (!el || el.readyState < 2) return;

    hasRevealedRef.current = true;
    try {
      if (el.currentTime > 0.12 && el.currentTime < 0.9) {
        el.currentTime = 0;
      }
    } catch {
      // Ignore seek restriction
    }

    el.defaultMuted = true;
    el.muted = !soundEnabled;
    setVideoFrameReady(true);
    setPhase('playing');

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!el) return;
        el.muted = true;
        setSoundEnabled(false);
        el.play().catch(() => {
          handleVideoFailure();
        });
      });
    }
  }, [handleVideoFailure, soundEnabled]);

  useEffect(() => {
    if (prefersReducedMotion || media.mode !== 'video') {
      return;
    }

    const el = videoRef.current;
    if (el) {
      el.defaultMuted = true;
      el.muted = !soundEnabled;
      if (el.readyState >= 2) {
        revealAndPlayFromFirstFrame();
      } else {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (!el) return;
            el.muted = true;
            setSoundEnabled(false);
            el.play().catch(() => handleVideoFailure());
          });
        }
      }
    }

    const decodeWatchdog = window.setTimeout(() => {
      const currentEl = videoRef.current;
      if (!currentEl) {
        handleVideoFailure();
        return;
      }
      if (!hasRevealedRef.current || (currentEl.currentTime < 0.05 && currentEl.paused)) {
        handleVideoFailure();
      }
    }, 3200);

    const upperWatchdog = window.setTimeout(() => {
      startLogoEndSequence();
    }, 7800);

    return () => {
      window.clearTimeout(decodeWatchdog);
      window.clearTimeout(upperWatchdog);
    };
  }, [
    prefersReducedMotion,
    media.mode,
    media.activeVideoSrc,
    revealAndPlayFromFirstFrame,
    handleVideoFailure,
    startLogoEndSequence,
  ]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = !soundEnabled;
    }
  }, [soundEnabled]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (videoRef.current) {
      videoRef.current.muted = !next;
    }
  };

  const handleVideoTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || completedRef.current) return;
    const duration = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 5.0;
    const pct = Math.min(100, Math.max(0, Math.round((el.currentTime / duration) * 100)));
    setVideoProgressPct(pct);
  };

  const sceneAttr =
    phase === 'loading' ? 1 : phase === 'playing' ? 2 : phase === 'logo-reveal' ? 3 : 4;
  const brandCodeSummary = getBrandCodeSummary(BRAND_REGISTRY, ' · ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مقدمه سینمایی آتا باتری"
      data-testid="cinematic-intro-overlay"
      data-intro-phase={phase}
      data-video-ready={String(videoFrameReady)}
      data-scene={sceneAttr}
      data-intro-mode={media.mode}
      data-intro-duration-ms={media.maxDurationMs}
      className={`fixed inset-0 z-50 bg-[#02070E] text-[#F2F6F8] flex flex-col justify-between overflow-hidden transition-opacity duration-350 ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Pure Video Background Stage */}
      <div className="pointer-events-none absolute inset-0 bg-[#02070E]" aria-hidden="true">
        {media.mode === 'video' && media.activeVideoSrc && (
          <video
            ref={videoRef}
            src={media.activeVideoSrc}
            autoPlay
            muted={!soundEnabled}
            playsInline
            preload="auto"
            onLoadedData={revealAndPlayFromFirstFrame}
            onCanPlay={revealAndPlayFromFirstFrame}
            onPlaying={revealAndPlayFromFirstFrame}
            onTimeUpdate={handleVideoTimeUpdate}
            onError={handleVideoFailure}
            onEnded={startLogoEndSequence}
            className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
              phase === 'playing' && videoFrameReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {phase === 'playing' && videoFrameReady && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#02070E]/55 via-transparent to-[#02070E]/65 pointer-events-none" />
        )}
      </div>

      {/* Minimal Top Bar */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          {phase !== 'loading' && (
            <span className="font-spec font-semibold tracking-wider text-[#00D2F8]" dir="ltr">
              ATA BATTERY · {brandCodeSummary}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {media.mode === 'video' && phase !== 'loading' && (
            <button
              type="button"
              data-testid="intro-sound-toggle"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'قطع صدای ویدیو' : 'فعال‌سازی صدای ویدیو'}
              className="min-h-[40px] px-3 py-1.5 rounded-md bg-[#001325]/80 border border-[#202D3A] hover:border-[#00D2F8] text-xs text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#8294A6]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'صدا فعال' : 'بی‌صدا'}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="intro-skip-button"
            onClick={finishIntro}
            className={`min-h-[40px] px-4 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              phase === 'loading'
                ? 'bg-[#07111D]/90 border border-[#202D3A] text-[#C4C6CD] hover:border-[#00D2F8] hover:text-[#F2F6F8]'
                : 'bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] shadow-[0_0_20px_rgba(0,210,248,0.28)]'
            }`}
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>رد کردن</span>
          </button>
        </div>
      </div>

      {/* End-Sequence Pure Brand Reveal (Zero Instructional Copy) */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-4 text-center my-auto flex flex-col justify-center items-center min-h-[56vh]">
        {phase === 'logo-reveal' && (
          <div
            data-testid="intro-logo-reveal"
            className="ata-logo-reveal relative overflow-hidden space-y-5 bg-[#001325]/92 border border-[#00D2F8]/45 rounded-2xl p-6 sm:p-10 shadow-[0_0_60px_rgba(0,210,248,0.22)] max-w-xl mx-auto w-full"
          >
            <span
              className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-[#D4AF37]/80"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-[#D4AF37]/80"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#D4AF37]/80"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#D4AF37]/80"
              aria-hidden="true"
            />

            {!prefersReducedMotion && (
              <div
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#00D2F8]/20 to-transparent ata-logo-sweep"
                aria-hidden="true"
              />
            )}

            <div className="relative z-10 text-xs text-[#D4AF37] font-semibold">
              {OFFICIAL_CONTACT.parentCompanyFa} — تأسیس {OFFICIAL_CONTACT.foundedYearFa} (
              {OFFICIAL_CONTACT.parkOriginFa})
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3">
              <OfficialAtaLogo size="hero" surface="transparent" showPersianLabel={false} />
              <span className="text-base sm:text-lg font-bold text-[#F2F6F8]">
                آتا باتری · <span className="text-[#00D2F8]">ATA Battery</span>
              </span>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-[#202D3A]">
              {BRAND_REGISTRY.map((brand, idx) => (
                <React.Fragment key={brand.id}>
                  {idx > 0 && (
                    <span className="text-[#8294A6]" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <BrandWordmark brand={brand} size="sm" />
                </React.Fragment>
              ))}
            </div>

            {prefersReducedMotion && (
              <div className="relative z-10 pt-1">
                <button
                  type="button"
                  onClick={finishIntro}
                  className="min-h-[42px] px-6 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <span>ورود به وب‌سایت</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Video Progress Hairline */}
      <div
        className={`relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 space-y-2 transition-opacity duration-300 ${
          phase === 'loading' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="h-1 w-full rounded-full bg-[#202D3A]/80 overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-[#00D2F8] to-[#D4AF37] transition-all duration-200"
            style={{ width: `${phase === 'logo-reveal' ? 100 : videoProgressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

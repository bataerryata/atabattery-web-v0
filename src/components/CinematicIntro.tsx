import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { INTRO_MEDIA, OFFICIAL_CONTACT } from '../data/catalog';
import {
  INTRO_MAX_DURATION_MS,
  INTRO_TIMELINE_MS,
  selectIntroMedia,
  type IntroAct,
  type IntroMediaConfig,
} from '../utils/introConfig';
import { AsaWordmark, OfficialAtaLogo, ZimaWordmark } from './BrandMarks';

interface CinematicIntroProps {
  onComplete: () => void;
  mediaConfig?: IntroMediaConfig;
}

const ACT_LABELS: Record<IntroAct, { code: string; titleFa: string }> = {
  1: { code: '01 / 04', titleFa: 'تاریکی و بیداری نور' },
  2: { code: '02 / 04', titleFa: 'حرکت روان در تونل مهندسی' },
  3: { code: '03 / 04', titleFa: 'هویت رسمی آتا باتری · زیما و آسا' },
  4: { code: '04 / 04', titleFa: 'ورود به نمایشگاه دیجیتال' },
};

/**
 * Full-screen 5.0-second first-visit cinematic intro.
 * Architecture:
 * 1. Video-first playback when clean watermark-free desktop/mobile MP4 assets are configured.
 * 2. Continuous octagonal cyan-gold cybernetic tunnel fallback stage (no jump cuts, no frame
 *    stretching, no factory imagery, no watermarked reference clip) on missing/errored video.
 * 3. Smooth cross-dissolve directly into the mounted Homepage Hero at 5.0s.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  mediaConfig = INTRO_MEDIA,
}) => {
  const [act, setAct] = useState<IntroAct>(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const completedRef = useRef(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  // Track responsive viewport & reduced-motion media queries safely
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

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

  // Lock background scroll while full-screen overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Strict <= 5.0s continuous 4-act cinematic timeline
  useEffect(() => {
    if (prefersReducedMotion) {
      setAct(3);
      return;
    }

    const t2 = window.setTimeout(() => setAct(2), INTRO_TIMELINE_MS.act2Start);
    const t3 = window.setTimeout(() => setAct(3), INTRO_TIMELINE_MS.act3Start);
    const t4 = window.setTimeout(() => setAct(4), INTRO_TIMELINE_MS.act4FadeStart);
    const tDone = window.setTimeout(
      () => finishIntro(),
      Math.min(media.maxDurationMs, INTRO_MAX_DURATION_MS),
    );

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(tDone);
    };
  }, [prefersReducedMotion, media.maxDurationMs]);

  // Sync mute state on native <video> element when active
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !soundEnabled;
    }
  }, [soundEnabled, media.activeVideoSrc]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);

    if (media.mode === 'video' && videoRef.current) {
      videoRef.current.muted = !next;
      return;
    }

    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (next) {
      try {
        if (!audioCtxRef.current) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = 54;
          filter.type = 'lowpass';
          filter.frequency.value = 140;
          gain.gain.value = 0.022;
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          audioCtxRef.current = ctx;
          gainRef.current = gain;
        } else {
          audioCtxRef.current.resume();
          if (gainRef.current) gainRef.current.gain.value = 0.022;
        }
      } catch {
        // Ignore browser autoplay audio policy
      }
    } else if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.value = 0;
    }
  };

  const progressPct = act * 25;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مقدمه سینمایی آتا باتری"
      data-testid="cinematic-intro-overlay"
      data-scene={act}
      data-intro-mode={media.mode}
      data-intro-duration-ms={media.maxDurationMs}
      className={`fixed inset-0 z-50 bg-[#02070E] text-[#F2F6F8] flex flex-col justify-between overflow-hidden transition-opacity duration-700 ${
        act === 4 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Stage: Video-First OR Reference-Inspired Octagonal Cyber-Tunnel */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {media.mode === 'video' && media.activeVideoSrc ? (
          <video
            ref={videoRef}
            src={media.activeVideoSrc}
            poster={media.posterSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            onEnded={() => {
              setAct(4);
              window.setTimeout(() => finishIntro(), 450);
            }}
            className={`w-full h-full object-cover object-center transition-all duration-700 ${
              act >= 3 ? 'opacity-25 blur-[2px] scale-105' : 'opacity-90'
            }`}
          />
        ) : (
          <>
            {/* Architectural Blueprint Grid + Octagonal Cyan/Gold Tunnel Ribs */}
            <div
              className={`absolute inset-0 ata-blueprint-grid transition-opacity duration-700 ${
                act >= 2 ? 'opacity-65' : 'opacity-20'
              }`}
            />

            {/* Clean Unbranded Black Electric Supercar Stage (Smooth Continuous Dolly, Zero Jump Cuts) */}
            {!posterError && (
              <div
                className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${
                  act === 1
                    ? 'opacity-30 brightness-[0.42] scale-[0.97]'
                    : act === 2
                      ? 'opacity-90 brightness-100 intro-tunnel-dolly'
                      : 'opacity-22 brightness-50 scale-105'
                }`}
              >
                <img
                  src={media.posterSrc}
                  alt=""
                  onError={() => setPosterError(true)}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            {/* Octagonal Cyan & Metallic-Gold Light Tunnel Overlay inspired by Reference Video */}
            <svg
              viewBox="0 0 1200 675"
              preserveAspectRatio="xMidYMid slice"
              className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
                act === 1
                  ? 'opacity-55'
                  : act === 2
                    ? 'opacity-95 intro-tunnel-expand'
                    : 'opacity-35'
              }`}
            >
              <defs>
                <linearGradient id="ataCyanRib" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00D2F8" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#00D2F8" stopOpacity="0.12" />
                </linearGradient>
                <linearGradient id="ataGoldRib" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Outer cyan octagonal portal */}
              <polygon
                points="140,0 1060,0 1200,150 1200,525 1060,675 140,675 0,525 0,150"
                fill="none"
                stroke="url(#ataCyanRib)"
                strokeWidth="2.5"
              />
              {/* Mid gold octagonal rib */}
              <polygon
                points="265,65 935,65 1045,190 1045,485 935,610 265,610 155,485 155,190"
                fill="none"
                stroke="url(#ataGoldRib)"
                strokeWidth="2"
              />
              {/* Inner cyan octagonal rib */}
              <polygon
                points="375,130 825,130 910,235 910,440 825,545 375,545 290,440 290,235"
                fill="none"
                stroke="url(#ataCyanRib)"
                strokeWidth="1.75"
              />
              {/* Deep gold core portal */}
              <polygon
                points="465,190 735,190 795,270 795,405 735,485 465,485 405,405 405,270"
                fill="none"
                stroke="url(#ataGoldRib)"
                strokeWidth="1.4"
              />
            </svg>

            {/* Controlled Wet Obsidian Floor Specular Bounce & Low Mist (zero heavy blur filter) */}
            <div className="absolute bottom-0 inset-x-0 h-[34%] bg-gradient-to-t from-[#02070E] via-[#001325]/65 to-transparent intro-mist-drift" />
            <div
              className={`absolute bottom-10 left-1/2 -translate-x-1/2 w-[82vw] max-w-[920px] h-[220px] transition-opacity duration-700 ${
                act >= 2 ? 'opacity-100' : 'opacity-25'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0,210,248,0.18) 0%, rgba(212,175,55,0.10) 42%, transparent 72%)',
              }}
            />

            {/* Continuous Aerodynamic Cyan & Gold Light Streaks during Act 2 */}
            {act === 2 && !prefersReducedMotion && (
              <>
                <div className="absolute top-[40%] inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#00D2F8] to-transparent intro-light-streak" />
                <div
                  className="absolute top-[59%] inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent intro-light-streak"
                  style={{ animationDelay: '0.28s' }}
                />
              </>
            )}
          </>
        )}

        {/* Top/Bottom Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#02070E]/85 via-transparent to-[#02070E]/95" />
        <div className="absolute bottom-24 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#00D2F8]/45 to-transparent" />
      </div>

      {/* Top Controls Bar */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-spec font-bold text-[#00D2F8]" dir="ltr">
            {ACT_LABELS[act].code}
          </span>
          <span className="text-[#8294A6] hidden sm:inline">· {ACT_LABELS[act].titleFa}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'قطع صدای محیطی مقدمه' : 'پخش صدای محیطی مقدمه'}
            className="min-h-[40px] px-3 py-1.5 rounded-md bg-[#001325]/85 border border-[#202D3A] hover:border-[#00D2F8] text-xs text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#8294A6]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'صدا فعال' : 'بی‌صدا'}</span>
          </button>

          <button
            type="button"
            data-testid="intro-skip-button"
            onClick={finishIntro}
            className="min-h-[40px] px-4 py-1.5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-[0_0_20px_rgba(0,210,248,0.28)]"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>رد کردن</span>
          </button>
        </div>
      </div>

      {/* Center Stage Narrative */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-4 text-center space-y-6 my-auto flex flex-col justify-center min-h-[58vh]">
        {act === 1 && (
          <div className="space-y-3">
            <p className="font-spec text-xs sm:text-sm tracking-[0.28em] text-[#00D2F8]" dir="ltr">
              GHALB SANAT JAHAN · ENERGY SYSTEMS
            </p>
            <h2 className="text-xl sm:text-3xl font-bold text-[#F2F6F8]">
              آغاز جریان قدرت از دل تاریکی
            </h2>
          </div>
        )}

        {act === 2 && (
          <div className="mt-auto mb-2 space-y-2 bg-[#02070E]/72 backdrop-blur-sm border border-[#202D3A]/85 rounded-xl px-6 py-4 max-w-xl mx-auto">
            <div className="font-spec text-[11px] tracking-widest text-[#D4AF37]" dir="ltr">
              CONTINUOUS DRIVE · 12V ARCHITECTURE
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#F2F6F8]">
              مهندسی‌شده برای استارت مطمئن و پایداری در هر اقلیم
            </h2>
          </div>
        )}

        {act >= 3 && (
          <div className="ata-logo-reveal relative overflow-hidden space-y-5 bg-[#001325]/92 backdrop-blur-md border border-[#00D2F8]/45 rounded-2xl p-6 sm:p-10 shadow-[0_0_60px_rgba(0,210,248,0.24)] max-w-2xl mx-auto w-full">
            {/* Restrained metallic-gold precision corner ticks */}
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

            {/* Cyan blueprint light sweep overlay */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#00D2F8]/20 to-transparent ata-logo-sweep"
              aria-hidden="true"
            />

            <div className="relative z-10 text-xs text-[#D4AF37] font-semibold">
              {OFFICIAL_CONTACT.parentCompanyFa} — تأسیس {OFFICIAL_CONTACT.foundedYearFa} (
              {OFFICIAL_CONTACT.parkOriginFa})
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3">
              <OfficialAtaLogo size="hero" surface="dark" showPersianLabel={false} />
              <span className="text-base sm:text-lg font-bold text-[#F2F6F8]">
                آتا باتری · <span className="text-[#00D2F8]">ATA Battery</span>
              </span>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-[#202D3A]">
              <span className="text-xs text-[#C4C6CD]">برندهای تولیدی:</span>
              <ZimaWordmark size="sm" />
              <span className="text-[#8294A6]" aria-hidden="true">
                ·
              </span>
              <AsaWordmark size="sm" />
            </div>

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
          </div>
        )}
      </div>

      {/* Bottom Progress Bar */}
      <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#8294A6]">
          <span>{OFFICIAL_CONTACT.parentCompanyFa} · آتا باتری</span>
          <span className="font-spec" dir="ltr">
            ZIMA &amp; ASA
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-[#202D3A] overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-[#00D2F8] to-[#D4AF37] transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

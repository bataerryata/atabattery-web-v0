import React, { Component, Suspense, lazy } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  OFFICIAL_CONTACT,
  getBrandNamesSummaryFa,
  getDynamicCapacities,
} from '../data/catalog';
import { MOTION_DURATIONS, MOTION_EASE, MOTION_STAGGER } from '../utils/motionTokens';
import { OfficialAtaLogo } from './BrandMarks';
import { EnergyPulse, PowerCore } from './motion';
import type { AppRoute } from './Navbar';

const LazyAtaEnergyBlueprint3D = lazy(() =>
  import('./AtaEnergyBlueprint3D').then((mod) => ({
    default: mod.AtaEnergyBlueprint3D,
  })),
);

const BlueprintViewportFallback: React.FC<{ label?: string }> = ({
  label = 'در حال آماده‌سازی مدل سه‌بعدی مهندسی آتا باتری...',
}) => (
  <div className="space-y-3">
    <div
      data-testid="ata-blueprint-fallback"
      className="relative rounded-2xl overflow-hidden border border-[#00D2F8]/25 bg-[#030B14] ata-blueprint-grid aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center p-6 shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
    >
      <div className="text-center space-y-3">
        <svg
          viewBox="0 0 420 260"
          className="w-full max-w-[300px] h-auto mx-auto opacity-80"
          role="img"
          aria-label="پیش‌نمای مهندسی باتری ۱۲ ولت آتا باتری"
        >
          <rect
            x="70"
            y="62"
            width="280"
            height="136"
            rx="8"
            fill="#091826"
            stroke="#00D2F8"
            strokeWidth="1.6"
          />
          <rect x="64" y="48" width="292" height="18" rx="4" fill="#11283d" stroke="#00D2F8" />
          <rect x="96" y="32" width="22" height="16" rx="3" fill="#4de2fa" />
          <rect x="302" y="32" width="22" height="16" rx="3" fill="#D4AF37" />
        </svg>
        <p className="text-[11px] text-[#8294A6]">{label}</p>
      </div>
    </div>
  </div>
);

class BlueprintErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <BlueprintViewportFallback label="نمای مهندسی دو‌بعدی باتری ۱۲ ولت آتا باتری" />
      );
    }
    return this.props.children;
  }
}

interface CinematicHeroProps {
  onNavigate: (page: AppRoute) => void;
  onReplayIntro: () => void;
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({ onNavigate, onReplayIntro }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const revealTransition = (delayIndex: number) =>
    prefersReducedMotion
      ? { duration: 0.01, delay: 0 }
      : {
          duration: MOTION_DURATIONS.heroReveal,
          delay: delayIndex * MOTION_STAGGER.hero,
          ease: MOTION_EASE.precision,
        };

  return (
    <section
      aria-label="نمایشگاه دیجیتال آتا باتری"
      className="relative bg-[#030B14] ata-blueprint-grid border-b border-[#202D3A] overflow-hidden"
    >
      {/* Atmospheric background haze, subtle PowerCore accent and studio floor reflections */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.9, ease: MOTION_EASE.standard }}
      >
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0, 210, 248, 0.14) 0%, rgba(0, 210, 248, 0.04) 45%, transparent 72%)',
          }}
        />
        <div className="hidden lg:block absolute top-10 left-10 opacity-40">
          <PowerCore size={180} />
        </div>
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-[#07111D] via-[#07111D]/65 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#00D2F8]/35 to-transparent" />
      </motion.div>

      {/* Studio Header Bar with Replay Intro */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition(0)}
        className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="text-xs text-[#8294A6] flex flex-wrap items-center gap-2">
          <EnergyPulse tone="cyan" size="sm" />
          <span className="font-semibold text-[#D4AF37]">{OFFICIAL_CONTACT.parentCompanyFa}</span>
          <span aria-hidden="true">·</span>
          <span className="font-spec font-semibold text-[#00D2F8]" dir="ltr">
            {OFFICIAL_CONTACT.businessBrandEn.toUpperCase()}
          </span>
          <span aria-hidden="true">·</span>
          <span>برندهای تولیدی {getBrandNamesSummaryFa(BRAND_REGISTRY)}</span>
        </div>

        <button
          type="button"
          data-testid="replay-intro-button"
          onClick={onReplayIntro}
          className="min-h-[36px] px-3 py-1.5 rounded-md bg-[#0D1B2A]/85 border border-[#202D3A] hover:border-[#00D2F8]/60 text-xs text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
          <span>نمایش مجدد مقدمه سینمایی</span>
        </button>
      </motion.div>

      {/* Main Split Stage */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Editorial Copy & Primary CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition(0.5)}
              className="flex flex-wrap items-center gap-3"
            >
              <OfficialAtaLogo size="md" surface="transparent" />
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition(1.3)}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F2F6F8] leading-[1.3] text-balance"
            >
              قدرت مهندسی‌شده برای{' '}
              <span className="text-[#00D2F8]">شروع مطمئن هر مسیر</span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition(2.1)}
              className="text-sm sm:text-base text-[#C4C6CD] leading-relaxed max-w-xl"
            >
              <strong className="text-[#F2F6F8]">
                {OFFICIAL_CONTACT.businessBrandFa} ({OFFICIAL_CONTACT.businessBrandEn})
              </strong>{' '}
              هویت تجاری و واحد تخصصی باتری{' '}
              <strong className="text-[#F2F6F8]">{OFFICIAL_CONTACT.parentCompanyFa}</strong> است که
              سبد محصولات و برندهای مستقل{' '}
              {BRAND_REGISTRY.map((b, idx) => (
                <React.Fragment key={b.id}>
                  {idx > 0 && ' و '}
                  <strong style={{ color: b.accentHex }}>
                    {b.nameFa} ({b.nameEn})
                  </strong>
                </React.Fragment>
              ))}{' '}
              را برای خودروهای سواری و سنگین عرضه می‌کند.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition(2.9)}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                type="button"
                onClick={() => onNavigate('selector')}
                className="min-h-[44px] px-6 py-3 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-sm font-bold inline-flex items-center gap-2 ata-btn-press shadow-[0_0_24px_rgba(0,210,248,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
              >
                <span>انتخاب باتری خودرو</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="min-h-[44px] px-6 py-3 rounded-md bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-sm font-semibold inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <span>مشاهده کاتالوگ محصولات</span>
              </button>
            </motion.div>

            {/* Grounded factual specs summary */}
            {(() => {
              const autoCaps = getDynamicCapacities(CATALOG_PRODUCTS, 'all', 'automotive');
              const heavyCaps = getDynamicCapacities(CATALOG_PRODUCTS, 'all', 'heavy-duty');
              const autoLabel =
                autoCaps.length > 1
                  ? `${autoCaps[0]} – ${autoCaps[autoCaps.length - 1]} Ah`
                  : autoCaps.length === 1
                    ? `${autoCaps[0]} Ah`
                    : '—';
              const heavyLabel =
                heavyCaps.length > 0 ? `${heavyCaps.join(' · ')} Ah` : '—';
              return (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={revealTransition(3.6)}
                  className="pt-4 border-t border-[#202D3A] grid grid-cols-3 gap-4 max-w-lg"
                >
                  <div>
                    <div className="text-[11px] text-[#8294A6]">ظرفیت‌های سواری کاتالوگ</div>
                    <div className="font-spec text-sm sm:text-base font-bold text-[#F2F6F8] mt-0.5" dir="ltr">
                      {autoLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#8294A6]">ظرفیت‌های سنگین کاتالوگ</div>
                    <div className="font-spec text-sm sm:text-base font-bold text-[#F2F6F8] mt-0.5" dir="ltr">
                      {heavyLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#8294A6]">ساختار صفحات</div>
                    <div className="text-sm sm:text-base font-bold text-[#D4AF37] mt-0.5">
                      اکسپند سرب-کلسیم
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </div>

          {/* Animated 3D ATA Energy Blueprint Stage */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, x: -16 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={revealTransition(1.5)}
            className="lg:col-span-6"
          >
            <BlueprintErrorBoundary>
              <Suspense fallback={<BlueprintViewportFallback />}>
                <LazyAtaEnergyBlueprint3D />
              </Suspense>
            </BlueprintErrorBoundary>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

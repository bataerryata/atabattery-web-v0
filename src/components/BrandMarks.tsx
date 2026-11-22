import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Battery, PhoneCall, Sparkles, ZoomIn } from 'lucide-react';
import {
  BRAND_PROFILES,
  CATALOG_CAPACITIES,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  type BatteryProduct,
  type ProductBrand,
} from '../data/catalog';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { CapacityProgress, LightSweep } from './motion';

interface OfficialAtaLogoProps {
  officialLogoSrc?: string;
  size?: 'header' | 'sm' | 'md' | 'lg' | 'hero';
  surface?: 'dark' | 'clean' | 'transparent';
  showPersianLabel?: boolean;
  className?: string;
}

/**
 * Official ATA Battery logo renderer.
 * Displays the exact uploaded vector asset (`/assets/aistudio/Logo_ata_96f3b9d9.svg`)
 * at its native 3104:1312 aspect ratio without redrawing, recoloring, or distorting.
 */
export const OfficialAtaLogo: React.FC<OfficialAtaLogoProps> = ({
  officialLogoSrc,
  size = 'sm',
  surface = 'dark',
  showPersianLabel = true,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const resolvedLogoSrc =
    officialLogoSrc ??
    (surface === 'transparent'
      ? OFFICIAL_CONTACT.headerLightAtaLogoSrc
      : OFFICIAL_CONTACT.officialAtaLogoSrc);

  const logoDimensions =
    size === 'hero'
      ? 'w-[220px] sm:w-[290px]'
      : size === 'lg'
        ? 'w-[164px] sm:w-[192px]'
        : size === 'md'
          ? 'w-[124px] sm:w-[144px]'
          : size === 'header'
            ? 'w-[96px] sm:w-[112px] lg:w-[120px]'
            : 'w-[92px] sm:w-[106px]';

  const padClass =
    surface === 'transparent' || surface === 'clean'
      ? 'p-0'
      : size === 'hero'
        ? 'px-5 py-3.5 rounded-xl'
        : size === 'lg'
          ? 'px-3.5 py-2 rounded-lg'
          : size === 'md'
            ? 'px-3 py-1.5 rounded-lg'
            : 'px-2.5 py-1 rounded-md';

  const persianTitleSize =
    size === 'hero'
      ? 'text-lg sm:text-xl'
      : size === 'lg'
        ? 'text-base'
        : size === 'md'
          ? 'text-sm sm:text-base'
          : size === 'header'
            ? 'text-sm sm:text-[15px]'
            : 'text-xs sm:text-sm';

  const hasVerifiedAsset = Boolean(resolvedLogoSrc && !imgError);

  return (
    <div
      data-logo-status={hasVerifiedAsset ? 'official-asset-loaded' : 'asset-load-error'}
      className={`inline-flex items-center ${size === 'header' ? 'gap-2.5 sm:gap-3.5' : 'gap-2.5'} whitespace-nowrap shrink-0 ${className}`}
    >
      <span
        className={`relative inline-flex items-center justify-center ${padClass} ${
          surface === 'transparent' || surface === 'clean'
            ? 'bg-transparent'
            : 'bg-[#F2F6F8] border border-[#00D2F8]/45 shadow-[0_0_20px_rgba(0,210,248,0.16)]'
        }`}
      >
        {hasVerifiedAsset ? (
          <img
            src={resolvedLogoSrc}
            alt="لوگوی رسمی آتا باتری (ATA Battery)"
            onError={() => setImgError(true)}
            className={`${logoDimensions} aspect-[3104/1312] h-auto object-contain select-none block`}
          />
        ) : (
          <span
            className={`font-spec text-xs font-bold ${
              surface === 'transparent' ? 'text-[#F2F6F8]' : 'text-[#001F39]'
            }`}
            dir="ltr"
          >
            ATA BATTERY
          </span>
        )}
      </span>

      {showPersianLabel && size === 'header' && (
        <span
          aria-hidden="true"
          className="h-8 w-px bg-[rgba(0,210,248,0.22)] shrink-0"
        />
      )}

      {showPersianLabel && (
        <span className="flex flex-col text-right leading-tight">
          <span
            className={`${persianTitleSize} font-bold tracking-tight ${
              surface === 'clean' ? 'text-[#001325]' : 'text-[#F2F6F8]'
            }`}
          >
            آتا باتری
          </span>
          <span
            className={`${
              size === 'header' ? 'text-[10px] sm:text-[11px] text-[#7AD9EE]' : 'text-[10px] text-[#00D2F8]/90'
            } font-medium`}
          >
            {OFFICIAL_CONTACT.parentCompanyFa}
          </span>
        </span>
      )}
    </div>
  );
};

export const AtaLogoMark: React.FC<{
  size?: 'header' | 'sm';
  surface?: 'dark' | 'clean' | 'transparent';
  className?: string;
}> = ({ size = 'sm', surface = 'dark', className = '' }) => (
  <OfficialAtaLogo size={size} surface={surface} showPersianLabel={true} className={className} />
);

export const ZimaWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.14em]'
      : size === 'sm'
        ? 'text-sm tracking-[0.12em]'
        : 'text-lg tracking-[0.14em]';

  return (
    <span className={`font-spec font-bold inline-flex items-center ${sizeClass}`} dir="ltr">
      <span className="text-[#F2F6F8]">ZIM</span>
      <span className="text-[#00D2F8]">A</span>
    </span>
  );
};

export const AsaWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.14em]'
      : size === 'sm'
        ? 'text-sm tracking-[0.12em]'
        : 'text-lg tracking-[0.14em]';

  return (
    <span className={`font-spec font-bold inline-flex items-center ${sizeClass}`} dir="ltr">
      <span className="text-[#F2F6F8]">AS</span>
      <span className="text-[#D4AF37]">A</span>
    </span>
  );
};

export const BrandSelectorTabs: React.FC<{
  selectedBrand: 'all' | ProductBrand;
  onSelectBrand: (brand: 'all' | ProductBrand) => void;
  includeAll?: boolean;
}> = ({ selectedBrand, onSelectBrand, includeAll = true }) => {
  const groupId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const tabs: { id: 'all' | ProductBrand; label: string; sub?: string }[] = includeAll
    ? [
        { id: 'all', label: 'هر دو برند' },
        { id: 'ZIMA', label: 'زیما · ZIMA', sub: '۹ مدل کاتالوگ' },
        { id: 'ASA', label: 'آسا · ASA', sub: 'استعلامی' },
      ]
    : [
        { id: 'ZIMA', label: 'زیما · ZIMA', sub: '۹ مدل کاتالوگ' },
        { id: 'ASA', label: 'آسا · ASA', sub: 'استعلامی' },
      ];

  return (
    <div
      role="group"
      aria-label="انتخاب برند محصول"
      className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#07111D] border border-[#202D3A]"
    >
      {tabs.map((tab) => {
        const active = selectedBrand === tab.id;
        const isAsa = tab.id === 'ASA';
        return (
          <button
            key={tab.id}
            type="button"
            data-testid={`brand-tab-${tab.id}`}
            onClick={() => onSelectBrand(tab.id)}
            className={`relative min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
              active ? 'text-[#001325]' : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`ata-brand-tab-${groupId}`}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                }
                className={`absolute inset-0 rounded-md ${
                  isAsa ? 'bg-[#D4AF37]' : 'bg-[#00D2F8]'
                }`}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
            {tab.sub && (
              <span
                className={`relative z-10 text-[10px] font-normal ${
                  active ? 'text-[#001325]/80' : 'text-[#8294A6]'
                }`}
              >
                ({tab.sub})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export const CapacityEnergyScale: React.FC<{
  selectedCapacity: number | 'all';
  onSelectCapacity: (cap: number | 'all') => void;
  disabled?: boolean;
}> = ({ selectedCapacity, onSelectCapacity, disabled = false }) => {
  const maxAh = 200;
  const activeRatio =
    selectedCapacity === 'all' ? 100 : Math.max(25, Math.round((selectedCapacity / maxAh) * 100));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#C4C6CD]">مقیاس بصری ظرفیت و توان راه‌اندازی (Ah):</span>
        <span className="font-spec text-[#00D2F8] font-bold tabular-nums" dir="ltr">
          {selectedCapacity === 'all' ? '50 – 200 Ah' : `${selectedCapacity} Ah`}
        </span>
      </div>

      {/* Animated Cyan-Gold Energy Scale Track (GPU scaleX) */}
      <CapacityProgress percent={activeRatio} disabled={disabled} />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelectCapacity('all')}
          className={`min-h-[36px] px-3 py-1 rounded-md border text-xs font-semibold transition-colors ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
            selectedCapacity === 'all' && !disabled
              ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
              : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8] disabled:opacity-45'
          }`}
        >
          همه ظرفیت‌ها
        </button>
        {CATALOG_CAPACITIES.map((cap) => {
          const isActive = selectedCapacity === cap && !disabled;
          return (
            <button
              key={cap}
              type="button"
              disabled={disabled}
              data-testid={`capacity-chip-${cap}`}
              onClick={() => onSelectCapacity(cap)}
              dir="ltr"
              className={`min-h-[36px] px-3 py-1 rounded-md border font-spec text-xs font-bold transition-colors ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                isActive
                  ? 'bg-[#00D2F8] border-[#00D2F8] text-[#001325]'
                  : 'bg-[#07111D] border-[#202D3A] text-[#F2F6F8] hover:border-[#00D2F8] disabled:opacity-45'
              }`}
            >
              {cap} Ah
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const AsaInquiryNoticeCard: React.FC<{
  onInquireAsa: () => void;
  onSwitchToZima?: () => void;
}> = ({ onInquireAsa, onSwitchToZima }) => (
  <div
    data-testid="asa-inquiry-notice"
    className="ata-card rounded-xl p-6 sm:p-8 border-[#D4AF37]/45 space-y-5"
  >
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202D3A] pb-4">
      <div className="flex items-center gap-2.5">
        <Sparkles className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
        <div>
          <span className="text-[11px] font-semibold text-[#D4AF37] block">
            برند مستقل تولیدی شرکت قلب صنعت جهان
          </span>
          <h3 className="text-lg font-bold text-[#F2F6F8]">برند آسا (ASA)</h3>
        </div>
      </div>
      <AsaWordmark size="md" />
    </div>

    <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
      {BRAND_PROFILES.ASA.summaryFa}
    </p>

    <div className="p-4 rounded-lg bg-[#07111D] border border-[#202D3A] flex flex-wrap items-center justify-between gap-3 text-xs">
      <span className="text-[#8294A6]">وضعیت مشخصات فنی، کد مدل و قیمت برند ASA:</span>
      <span className="font-bold text-[#D4AF37]">{UNAVAILABLE_LABEL} — بدون اطلاعات تاییدنشده</span>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onInquireAsa}
        className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#D4AF37] hover:bg-[#E0BE52] text-[#001325] text-xs font-bold inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
      >
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        <span>استعلام مدل‌ها و موجودی برند آسا (ASA)</span>
      </button>

      {onSwitchToZima && (
        <button
          type="button"
          onClick={onSwitchToZima}
          className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-xs font-semibold inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
        >
          <span>مشاهده کاتالوگ کامل زیما (ZIMA)</span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  </div>
);

export const BatteryMediaFrame: React.FC<{
  product: BatteryProduct;
  className?: string;
  onZoom?: () => void;
  showLightSweep?: boolean;
}> = ({ product, className = '', onZoom, showLightSweep = false }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#030F1B] border border-[#202D3A] group-hover:border-[#00D2F8]/40 transition-colors aspect-[4/3] flex items-center justify-center ${className}`}
    >
      {showLightSweep && <LightSweep className="z-10" intervalSeconds={9} />}

      {!imgError ? (
        <img
          src={product.image}
          alt={`${product.nameFa} - کد ${product.modelCode}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 text-[#8294A6] p-4">
          <Battery className="h-12 w-12 text-[#00D2F8]" aria-hidden="true" />
          <span className="font-spec text-xs font-semibold text-[#F2F6F8]" dir="ltr">
            {product.brand} {product.capacityAh} Ah · {product.modelCode}
          </span>
        </div>
      )}

      {/* Subtle studio vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030F1B]/85 via-transparent to-transparent"
        aria-hidden="true"
      />

      {/* Optional studio zoom button (used on Product Detail) */}
      {onZoom && !imgError && (
        <button
          type="button"
          data-testid="product-image-zoom-trigger"
          onClick={onZoom}
          aria-label={`بزرگنمایی تصویر ${product.shortTitleFa}`}
          className="absolute top-2.5 left-2.5 z-20 min-h-[34px] min-w-[34px] px-2.5 py-1.5 rounded-md bg-[#07111D]/85 backdrop-blur-sm border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] hover:text-[#00D2F8] inline-flex items-center gap-1.5 text-[11px] font-semibold ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>بزرگنمایی</span>
        </button>
      )}

      {/* Crisp nameplate indicator grounded in official catalog */}
      <div className="absolute bottom-2.5 inset-x-3 z-10 flex items-center justify-between gap-2 text-xs">
        <span
          className="font-spec font-semibold text-[#F2F6F8] bg-[#07111D]/85 backdrop-blur-sm border border-[#202D3A] px-2.5 py-1 rounded transition-colors group-hover:border-[#00D2F8]/40"
          dir="ltr"
        >
          {product.brand} · {product.capacityAh} Ah
        </span>
        <span
          className="font-spec text-[11px] font-semibold text-[#00D2F8] bg-[#07111D]/85 backdrop-blur-sm border border-[#00D2F8]/35 px-2 py-1 rounded"
          dir="ltr"
        >
          {product.modelCode}
        </span>
      </div>
    </div>
  );
};

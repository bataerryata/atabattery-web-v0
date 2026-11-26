import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Battery, PhoneCall, Sparkles, ZoomIn } from 'lucide-react';
import {
  BRAND_PROFILES,
  BRAND_REGISTRY,
  CATALOG_CAPACITIES,
  CATALOG_PRODUCTS,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  getBrandProducts,
  type BatteryProduct,
  type BrandDefinition,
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
 * Displays the uploaded vector asset at its native 3104:1312 aspect ratio
 * without redrawing, recoloring, or distorting.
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

/**
 * Reusable brand wordmark driven entirely by BrandDefinition from BRAND_REGISTRY.
 * Supports optional dedicated brand SVG logo or clean geometric wordmark with custom accent color.
 */
export const BrandWordmark: React.FC<{
  brand: BrandDefinition;
  size?: 'sm' | 'md' | 'lg';
}> = ({ brand, size = 'md' }) => {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.14em]'
      : size === 'sm'
        ? 'text-sm tracking-[0.12em]'
        : 'text-lg tracking-[0.14em]';

  if (brand.logoSrc) {
    const hClass = size === 'lg' ? 'h-8' : size === 'sm' ? 'h-5' : 'h-6';
    return (
      <img
        src={brand.logoSrc}
        alt={`برند ${brand.nameFa} (${brand.nameEn})`}
        className={`${hClass} w-auto object-contain select-none`}
      />
    );
  }

  const trail = Math.max(0, Math.min(brand.nameEn.length, brand.wordmarkAccentTrailingChars ?? 1));
  const prefix = trail > 0 ? brand.nameEn.slice(0, brand.nameEn.length - trail) : brand.nameEn;
  const suffix = trail > 0 ? brand.nameEn.slice(brand.nameEn.length - trail) : '';

  return (
    <span className={`font-spec font-bold inline-flex items-center ${sizeClass}`} dir="ltr">
      <span className="text-[#F2F6F8]">{prefix}</span>
      {suffix && <span style={{ color: brand.accentHex }}>{suffix}</span>}
    </span>
  );
};

export const ZimaWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => (
  <BrandWordmark brand={BRAND_PROFILES.ZIMA} size={size} />
);

export const AsaWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => (
  <BrandWordmark brand={BRAND_PROFILES.ASA} size={size} />
);

export const BrandSelectorTabs: React.FC<{
  selectedBrand: 'all' | ProductBrand;
  onSelectBrand: (brand: 'all' | ProductBrand) => void;
  includeAll?: boolean;
  brands?: readonly BrandDefinition[];
  products?: readonly BatteryProduct[];
}> = ({
  selectedBrand,
  onSelectBrand,
  includeAll = true,
  brands = BRAND_REGISTRY,
  products = CATALOG_PRODUCTS,
}) => {
  const groupId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const dynamicBrandTabs = brands.map((brand) => {
    const skuCount = getBrandProducts(brand.id, products).length;
    const sub =
      brand.publicationStatus === 'published' && skuCount > 0
        ? `${skuCount} مدل کاتالوگ`
        : brand.publicationStatus === 'coming-soon'
          ? 'به‌زودی'
          : 'استعلامی';

    return {
      id: brand.id as ProductBrand,
      label: `${brand.nameFa} · ${brand.nameEn}`,
      sub,
      accentHex: brand.accentHex,
    };
  });

  const tabs: { id: 'all' | ProductBrand; label: string; sub?: string; accentHex: string }[] =
    includeAll
      ? [
          { id: 'all', label: 'همه برندها', accentHex: '#00D2F8' },
          ...dynamicBrandTabs,
        ]
      : dynamicBrandTabs;

  return (
    <div
      role="group"
      aria-label="انتخاب برند محصول"
      className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#07111D] border border-[#202D3A]"
    >
      {tabs.map((tab) => {
        const active = selectedBrand === tab.id;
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
                style={{ backgroundColor: tab.accentHex }}
                className="absolute inset-0 rounded-md"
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
  capacities?: readonly number[];
  resultCount?: number;
}> = ({
  selectedCapacity,
  onSelectCapacity,
  disabled = false,
  capacities = CATALOG_CAPACITIES,
  resultCount,
}) => {
  const maxAh = capacities.length > 0 ? capacities[capacities.length - 1] : 200;
  const minAh = capacities.length > 0 ? capacities[0] : 50;
  const activeRatio =
    capacities.length === 0
      ? 0
      : selectedCapacity === 'all'
        ? 100
        : Math.max(25, Math.round((selectedCapacity / maxAh) * 100));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#C4C6CD]">فیلتر بر اساس ظرفیت باتری (Ah):</span>
          {typeof resultCount === 'number' && capacities.length > 0 && !disabled && (
            <span className="text-[11px] text-[#8294A6]">
              ({resultCount} مدل)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-spec text-[#00D2F8] font-bold tabular-nums" dir="ltr">
            {capacities.length === 0
              ? UNAVAILABLE_LABEL
              : selectedCapacity === 'all'
                ? `${minAh} – ${maxAh} Ah`
                : `${selectedCapacity} Ah`}
          </span>
          {selectedCapacity !== 'all' && !disabled && capacities.length > 0 && (
            <button
              type="button"
              data-testid="capacity-reset-chip"
              onClick={() => onSelectCapacity('all')}
              className="text-[11px] font-semibold text-[#D4AF37] hover:underline"
            >
              نمایش همه
            </button>
          )}
        </div>
      </div>

      {/* Animated Cyan-Gold Energy Scale Track (GPU scaleX) */}
      <CapacityProgress percent={activeRatio} disabled={disabled || capacities.length === 0} />

      <div role="group" aria-label="فیلتر ظرفیت باتری بر حسب آمپرساعت" className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled || capacities.length === 0}
          aria-pressed={selectedCapacity === 'all' && !disabled && capacities.length > 0}
          onClick={() => onSelectCapacity('all')}
          className={`min-h-[36px] px-3 py-1 rounded-md border text-xs font-semibold transition-colors ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
            selectedCapacity === 'all' && !disabled && capacities.length > 0
              ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
              : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8] disabled:opacity-45'
          }`}
        >
          همه ظرفیت‌ها
        </button>
        {capacities.map((cap) => {
          const isActive = selectedCapacity === cap && !disabled;
          return (
            <button
              key={cap}
              type="button"
              disabled={disabled}
              aria-pressed={isActive}
              data-testid={`capacity-chip-${cap}`}
              onClick={() => onSelectCapacity(isActive ? 'all' : cap)}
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

export const BrandInquiryNoticeCard: React.FC<{
  brand: BrandDefinition;
  onInquireBrand: (brand: BrandDefinition) => void;
  onSwitchToPublishedBrand?: () => void;
  publishedBrand?: BrandDefinition;
}> = ({ brand, onInquireBrand, onSwitchToPublishedBrand, publishedBrand }) => (
  <div
    data-testid={`brand-inquiry-notice-${brand.id}`}
    className="ata-card rounded-xl p-6 sm:p-8 space-y-5"
    style={{ borderColor: `${brand.accentHex}73` }}
  >
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202D3A] pb-4">
      <div className="flex items-center gap-2.5">
        <Sparkles className="h-5 w-5" style={{ color: brand.accentHex }} aria-hidden="true" />
        <div>
          <span className="text-[11px] font-semibold block" style={{ color: brand.accentHex }}>
            برند قابل عرضه در {OFFICIAL_CONTACT.businessBrandFa}
          </span>
          <h3 className="text-lg font-bold text-[#F2F6F8]">
            برند {brand.nameFa} ({brand.nameEn})
          </h3>
        </div>
      </div>
      <BrandWordmark brand={brand} size="md" />
    </div>

    <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">{brand.summaryFa}</p>

    <div className="p-4 rounded-lg bg-[#07111D] border border-[#202D3A] flex flex-wrap items-center justify-between gap-3 text-xs">
      <span className="text-[#8294A6]">
        وضعیت مشخصات فنی، کد مدل و قیمت برند {brand.nameEn}:
      </span>
      <span className="font-bold" style={{ color: brand.accentHex }}>
        {UNAVAILABLE_LABEL} — بدون اطلاعات تاییدنشده
      </span>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => onInquireBrand(brand)}
        style={{ backgroundColor: brand.accentHex }}
        className="min-h-[42px] px-5 py-2.5 rounded-md hover:opacity-90 text-[#001325] text-xs font-bold inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
      >
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        <span>
          استعلام مدل‌ها و موجودی برند {brand.nameFa} ({brand.nameEn})
        </span>
      </button>

      {onSwitchToPublishedBrand && publishedBrand && (
        <button
          type="button"
          onClick={onSwitchToPublishedBrand}
          className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-xs font-semibold inline-flex items-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
        >
          <span>
            مشاهده کاتالوگ کامل {publishedBrand.nameFa} ({publishedBrand.nameEn})
          </span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  </div>
);

/** Backwards-compatible wrapper for ASA inquiry card */
export const AsaInquiryNoticeCard: React.FC<{
  onInquireAsa: () => void;
  onSwitchToZima?: () => void;
}> = ({ onInquireAsa, onSwitchToZima }) => (
  <BrandInquiryNoticeCard
    brand={BRAND_PROFILES.ASA}
    onInquireBrand={onInquireAsa}
    onSwitchToPublishedBrand={onSwitchToZima}
    publishedBrand={BRAND_PROFILES.ZIMA}
  />
);

export const BatteryMediaFrame: React.FC<{
  product: BatteryProduct;
  className?: string;
  onZoom?: () => void;
  showLightSweep?: boolean;
}> = ({ product, className = '', onZoom, showLightSweep = false }) => {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(product.image && !imgError);
  const capLabel =
    typeof product.capacityAh === 'number' ? `${product.capacityAh} Ah` : product.categoryFa;

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#030F1B] border border-[#202D3A] group-hover:border-[#00D2F8]/40 transition-colors aspect-[4/3] flex items-center justify-center ${className}`}
    >
      {showLightSweep && <LightSweep className="z-10" intervalSeconds={9} />}

      {hasImage ? (
        <img
          src={product.image ?? ''}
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
            {product.brand} {capLabel} · {product.modelCode}
          </span>
        </div>
      )}

      {/* Subtle studio vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030F1B]/85 via-transparent to-transparent"
        aria-hidden="true"
      />

      {/* Optional studio zoom button (used on Product Detail) */}
      {onZoom && hasImage && (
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
          {product.brand} · {capLabel}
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

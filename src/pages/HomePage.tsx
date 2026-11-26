import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  Download,
  Handshake,
  ShieldCheck,
} from 'lucide-react';
import {
  ASSETS,
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  KNOWLEDGE_ARTICLES,
  OFFICIAL_CATALOG_PDF_URL,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  WARRANTY_RULES,
  getBrandById,
  getBrandCodeSummary,
  getBrandNamesSummaryFa,
  getBrandProducts,
  getDynamicCapacities,
  getPublishedBrands,
  type BrandDefinition,
  type ProductBrand,
} from '../data/catalog';
import type { TradeInDraft } from '../utils/catalogLogic';
import type { AppRoute } from '../components/Navbar';
import { CinematicHero } from '../components/CinematicHero';
import { InteractiveVehicleSelector } from '../components/InteractiveVehicleSelector';
import {
  BatteryMediaFrame,
  BrandInquiryNoticeCard,
  BrandSelectorTabs,
  BrandWordmark,
  CapacityEnergyScale,
} from '../components/BrandMarks';
import { TradeInPanel } from '../components/TradeInPanel';
import { CircuitTrace, RevealGroup, RevealItem, ScrollReveal } from '../components/motion';

interface HomePageProps {
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onReplayIntro: () => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
  tradeIn: TradeInDraft;
  onChangeTradeIn: (next: TradeInDraft) => void;
  onAddNewBatteryWithTradeIn: (productId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onAddToCart,
  onReplayIntro,
  onInquireAsa,
  onInquireBrand,
  tradeIn,
  onChangeTradeIn,
  onAddNewBatteryWithTradeIn,
}) => {
  const [techImgError, setTechImgError] = useState(false);
  const publishedBrands = useMemo(
    () => getPublishedBrands(BRAND_REGISTRY, CATALOG_PRODUCTS),
    [],
  );
  const defaultPublishedBrand = publishedBrands[0] ?? BRAND_REGISTRY[0];
  const [showcaseBrand, setShowcaseBrand] = useState<ProductBrand>(
    defaultPublishedBrand?.id ?? 'ZIMA',
  );
  const [showcaseCapacity, setShowcaseCapacity] = useState<number | 'all'>('all');

  const activeBrandDef = useMemo(
    () => getBrandById(showcaseBrand, BRAND_REGISTRY),
    [showcaseBrand],
  );
  const activeBrandProducts = useMemo(
    () => getBrandProducts(showcaseBrand, CATALOG_PRODUCTS),
    [showcaseBrand],
  );
  const isActiveBrandPublished = Boolean(
    activeBrandDef?.publicationStatus === 'published' && activeBrandProducts.length > 0,
  );
  const showcaseCapacities = useMemo(
    () => getDynamicCapacities(CATALOG_PRODUCTS, showcaseBrand),
    [showcaseBrand],
  );

  const showcasedProducts = useMemo(() => {
    if (!isActiveBrandPublished) return [];
    if (showcaseCapacity !== 'all') {
      return activeBrandProducts.filter((p) => p.capacityAh === showcaseCapacity);
    }
    const featured = activeBrandProducts.filter((p) => p.featuredInShowcase);
    return (featured.length > 0 ? featured : activeBrandProducts).slice(0, 4);
  }, [activeBrandProducts, isActiveBrandPublished, showcaseCapacity]);

  const triggerBrandInquiry = (brand: BrandDefinition) => {
    if (onInquireBrand) {
      onInquireBrand(brand);
    } else {
      onInquireAsa();
    }
  };

  return (
    <div>
      {/* 1. Showroom Hero */}
      <CinematicHero onNavigate={(p) => onNavigate(p)} onReplayIntro={onReplayIntro} />

      {/* 2 & 3. Corporate Architecture: Parent Company (قلب صنعت جهان) -> ATA Battery */}
      <ScrollReveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Parent Company: شرکت قلب صنعت جهان */}
          <div className="lg:col-span-6 ata-card rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#D4AF37] font-semibold">شرکت مادر</span>
                <span className="text-[#8294A6]">تأسیس {OFFICIAL_CONTACT.foundedYearFa}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F2F6F8] flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{OFFICIAL_CONTACT.parentCompanyFa}</span>
              </h2>
              <p className="text-sm text-[#C4C6CD] leading-relaxed">
                <strong className="text-[#F2F6F8]">{OFFICIAL_CONTACT.parentCompanyFa}</strong> فعالیت خود
                را از سال {OFFICIAL_CONTACT.foundedYearFa} در{' '}
                <strong className="text-[#F2F6F8]">{OFFICIAL_CONTACT.parkOriginFa}</strong> آغاز کرده و{' '}
                {OFFICIAL_CONTACT.productScopeFa} است.
              </p>
            </div>
            <div className="pt-4 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#8294A6]">
                استاندارد ملی ثبت‌شده در کاتالوگ:{' '}
                <span className="font-spec text-[#D4AF37]" dir="ltr">
                  {OFFICIAL_CONTACT.isiriStandard}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="font-bold text-[#00D2F8] hover:underline inline-flex items-center gap-1"
              >
                <span>آشنایی با شرکت</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Business Identity: آتا باتری (ATA Battery) */}
          <div className="lg:col-span-6 ata-card rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-4 border-[#00D2F8]/35">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#00D2F8] font-semibold">تأمین و عرضه باتری خودرو</span>
                <span className="font-spec text-[#F2F6F8]" dir="ltr">
                  ATA BATTERY
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F2F6F8]">
                آتا باتری؛ انتخاب مطمئن‌تر برای خودرو و ناوگان
              </h2>
              <p className="text-sm text-[#C4C6CD] leading-relaxed">
                <strong className="text-[#00D2F8]">
                  {OFFICIAL_CONTACT.businessBrandFa} ({OFFICIAL_CONTACT.businessBrandEn})
                </strong>{' '}
                هویت تخصصی حوزه باتری شرکت قلب صنعت جهان است که عرضه، مشاوره انتخاب، خدمات گارانتی
                و تحویل باتری فرسوده همزمان با خرید باتری جدید را برای برندهای قابل عرضه{' '}
                {BRAND_REGISTRY.map((b, idx) => (
                  <React.Fragment key={b.id}>
                    {idx > 0 && ' و '}
                    <strong style={{ color: b.accentHex }}>
                      {b.nameFa} ({b.nameEn})
                    </strong>
                  </React.Fragment>
                ))}{' '}
                پشتیبانی می‌کند.
              </p>
            </div>
            <div className="pt-4 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#8294A6]">{OFFICIAL_CONTACT.addressFa}</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-bold text-[#00D2F8] hover:underline inline-flex items-center gap-1"
              >
                <span>تماس با واحد فروش</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 4. Supplied Product Brands (Brand-Independent Registry) */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            BRAND_REGISTRY.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {BRAND_REGISTRY.map((brand) => {
            const brandSkus = getBrandProducts(brand.id, CATALOG_PRODUCTS);
            const hasPublishedCatalog =
              brand.publicationStatus === 'published' && brandSkus.length > 0;
            return (
              <div
                key={brand.id}
                data-testid={`home-brand-card-${brand.id}`}
                className="ata-card rounded-xl p-6 space-y-4"
                style={{ borderColor: `${brand.accentHex}59` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: brand.accentHex }}>
                    برند قابل عرضه در آتا باتری
                  </span>
                  <BrandWordmark brand={brand} size="sm" />
                </div>
                <h3 className="text-lg font-bold text-[#F2F6F8]">
                  {brand.nameFa} ({brand.nameEn}) — {brand.taglineFa}
                </h3>
                <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                  {brand.summaryFa}
                </p>
                <div className="pt-3 border-t border-[#202D3A] flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold" style={{ color: brand.accentHex }}>
                    {brand.statusFa}
                  </span>
                  {hasPublishedCatalog ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowcaseBrand(brand.id);
                        setShowcaseCapacity('all');
                        onNavigate('catalog');
                      }}
                      className="font-bold text-[#F2F6F8] hover:text-[#00D2F8] inline-flex items-center gap-1"
                    >
                      <span>کاتالوگ کامل {brand.nameEn}</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerBrandInquiry(brand)}
                      className="font-bold hover:underline inline-flex items-center gap-1"
                      style={{ color: brand.accentHex }}
                    >
                      <span>استعلام محصولات {brand.nameEn}</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* 5 & 6. Interactive Brand & Capacity Showcase */}
      <section className="border-y border-[#202D3A] bg-[#030F1B]/60 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#00D2F8]">
                بررسی سریع برند و ظرفیت (Ah)
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
                مقایسه سریع محصولات بر اساس برند و ظرفیت
              </h2>
            </div>

            <BrandSelectorTabs
              selectedBrand={showcaseBrand}
              includeAll={false}
              onSelectBrand={(b) => {
                if (b !== 'all') {
                  setShowcaseBrand(b);
                  setShowcaseCapacity('all');
                }
              }}
            />
          </div>

          <div className="ata-card rounded-xl p-5 sm:p-6">
            <CapacityEnergyScale
              selectedCapacity={showcaseCapacity}
              capacities={showcaseCapacities}
              disabled={!isActiveBrandPublished}
              resultCount={showcasedProducts.length}
              onSelectCapacity={(cap) => setShowcaseCapacity(cap)}
            />
          </div>

          {!isActiveBrandPublished && activeBrandDef ? (
            <BrandInquiryNoticeCard
              brand={activeBrandDef}
              onInquireBrand={triggerBrandInquiry}
              onSwitchToPublishedBrand={() => {
                if (defaultPublishedBrand) {
                  setShowcaseBrand(defaultPublishedBrand.id);
                  setShowcaseCapacity('all');
                }
              }}
              publishedBrand={defaultPublishedBrand}
            />
          ) : showcasedProducts.length === 0 ? (
            <div
              data-testid="home-showcase-empty"
              className="ata-card rounded-xl p-8 text-center space-y-3 border-[#202D3A]"
            >
              <p className="text-sm font-bold text-[#F2F6F8]">
                محصولی با این ظرفیت در برند انتخاب‌شده ثبت نشده است.
              </p>
              <button
                type="button"
                onClick={() => setShowcaseCapacity('all')}
                className="min-h-[38px] px-4 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
              >
                نمایش همه ظرفیت‌ها
              </button>
            </div>
          ) : (
            <RevealGroup
              testId="home-showcase-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {showcasedProducts.map((product) => (
                <RevealItem key={product.id}>
                  <article className="ata-card ata-card-interactive rounded-lg p-4 flex flex-col justify-between group h-full">
                    <div className="space-y-4">
                      <BatteryMediaFrame product={product} />

                      <div className="space-y-1.5">
                        <div className="text-[11px] text-[#8294A6] flex items-center gap-1.5">
                          <span>{product.categoryFa}</span>
                          {product.construction && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-spec" dir="ltr">
                                {product.construction}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-[#F2F6F8] leading-snug">
                          {product.shortTitleFa}
                        </h3>
                      </div>

                      <dl className="grid grid-cols-3 gap-2 pt-2 border-t border-[#202D3A] text-center text-xs">
                        <div>
                          <dt className="text-[10px] text-[#8294A6]">ظرفیت</dt>
                          <dd className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
                            {typeof product.capacityAh === 'number'
                              ? `${product.capacityAh} Ah`
                              : UNAVAILABLE_LABEL}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-[#8294A6]">CCA</dt>
                          <dd className="font-spec font-bold text-[#00D2F8]" dir="ltr">
                            {typeof product.cca === 'number'
                              ? `${product.cca} A`
                              : UNAVAILABLE_LABEL}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] text-[#8294A6]">قالب</dt>
                          <dd className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
                            {product.caseType ?? UNAVAILABLE_LABEL}
                          </dd>
                        </div>
                      </dl>
                    </div>

                  <div className="pt-4 mt-4 border-t border-[#202D3A] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#8294A6]">قیمت و موجودی:</span>
                      <span className="font-semibold text-[#D4AF37]">{product.priceStatus}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-label={`مشخصات فنی ${product.shortTitleFa}`}
                        onClick={() => onNavigate('product', product.id)}
                        className="min-h-[38px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] transition-colors"
                      >
                        مشخصات فنی
                      </button>
                      <button
                        type="button"
                        aria-label={`افزودن ${product.shortTitleFa} به سبد`}
                        onClick={() => onAddToCart(product.id)}
                        className="min-h-[38px] px-3 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
                      >
                        افزودن به سبد
                      </button>
                    </div>
                  </div>
                </article>
                </RevealItem>
              ))}
            </RevealGroup>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="min-h-[40px] px-4 py-2 rounded-md bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-2 transition-colors"
            >
              <span>مشاهده کاتالوگ کامل و فیلترهای پیشرفته</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. Interactive Vehicle Battery Selector (Car & Motorcycle) */}
      <ScrollReveal as="section" variant="fadeUp" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <InteractiveVehicleSelector
          variant="homepage"
          initialVehicleType={null}
          onNavigate={onNavigate}
          onAddToCart={onAddToCart}
          onInquireAsa={onInquireAsa}
          onInquireBrand={onInquireBrand}
        />
      </ScrollReveal>

      {/* 8. Prominent Old Battery Trade-In Section */}
      <ScrollReveal as="section" variant="fadeUp" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20">
        <TradeInPanel
          mode="standalone"
          tradeIn={tradeIn}
          onChangeTradeIn={onChangeTradeIn}
          onAddNewBatteryWithTradeIn={onAddNewBatteryWithTradeIn}
        />
      </ScrollReveal>

      {/* 9. Technology & Quality (Expanded Metal Grids + Blueprint Layer) */}
      <section className="border-y border-[#202D3A] bg-[#030F1B]/60 ata-blueprint-grid py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>ساختار صفحات باتری (کاتالوگ زیما)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
                صفحات اکسپند شده سرب-کلسیم؛ استارت مطمئن و دوام بیشتر
              </h2>
              <p className="text-sm text-[#C4C6CD] leading-relaxed">
                در باتری‌های دارای شبکه اکسپند شده سرب-کلسیم، ساختار یکپارچه و متراکم صفحات به انتقال
                یکنواخت جریان کمک کرده و پایداری عملکرد باتری را در شرایط کاری روزانه حفظ می‌کند.
              </p>
              <ul className="space-y-3 text-sm text-[#F2F6F8]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00D2F8] shrink-0 mt-1" aria-hidden="true" />
                  <span>انتقال یکنواخت جریان در استارت‌های روزانه</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00D2F8] shrink-0 mt-1" aria-hidden="true" />
                  <span>مقاومت مناسب صفحات در برابر خوردگی و لرزش جاده</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00D2F8] shrink-0 mt-1" aria-hidden="true" />
                  <span>حفظ توان استارت‌زنی در هوای سرد</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00D2F8] shrink-0 mt-1" aria-hidden="true" />
                  <span>کاهش نیاز به نگهداری در مدل‌های سیلد (SMF)</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-xl overflow-hidden border border-[#202D3A] bg-[#07111D] aspect-[4/3]">
                {!techImgError ? (
                  <img
                    src={ASSETS.plateTech}
                    alt="ساختار صفحات اکسپند شده سرب-کلسیم و سپراتورهای متخلخل در باتری‌های زیما"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() => setTechImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center p-6 text-sm text-[#8294A6]">
                    Expanded Metal Grid &amp; Porous Rubber Separators
                  </div>
                )}

                {/* Subtle Blueprint Energy Overlay */}
                <CircuitTrace className="absolute inset-0 w-full h-full opacity-55" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10 & 11. Commercial Partnership + Warranty & Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <div className="ata-card rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                <Handshake className="h-4 w-4" aria-hidden="true" />
                <span>همکاری تجاری و توسعه شبکه فروش</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F2F6F8]">
                همکاری با نمایندگان، عمده‌فروشان و ناوگان‌های سازمانی
              </h2>
              <p className="text-sm text-[#C4C6CD] leading-relaxed">
                واحد فروش {OFFICIAL_CONTACT.businessBrandFa} ({OFFICIAL_CONTACT.parentCompanyFa})
                آماده همکاری در زمینه اخذ عاملیت رسمی برندهای{' '}
                {getBrandCodeSummary(BRAND_REGISTRY)}، تامین عمده و سرویس‌دهی به ناوگان‌های
                حمل‌ونقل سازمانی است.
              </p>
            </div>
            <div className="pt-4 border-t border-[#202D3A]">
              <button
                type="button"
                onClick={() => onNavigate('partnership')}
                className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#001325] border border-[#D4AF37]/60 hover:bg-[#D4AF37]/10 text-[#D4AF37] text-xs font-bold inline-flex items-center gap-2 transition-colors"
              >
                <span>درخواست همکاری تجاری</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ata-card rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>خدمات مشتریان و استعلام گارانتی</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F2F6F8]">
                شفافیت شرایط ضمانت و پشتیبانی خریداران
              </h2>
              <p className="text-sm text-[#C4C6CD] leading-relaxed">
                در بخش گارانتی، ضوابط ثبت‌شده در کاتالوگ (از جمله{' '}
                {WARRANTY_RULES.find((r) => r.isVerifiedInCatalog)?.titleFa ??
                  'ضوابط ضمانت تعویض برندهای منتشرشده'}
                ) به همراه فرم استعلام وضعیت سریال و راهنمای شفاف بخش‌های نیازمند استعلام ارائه شده
                است.
              </p>
            </div>
            <div className="pt-4 border-t border-[#202D3A]">
              <button
                type="button"
                onClick={() => onNavigate('warranty')}
                className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-xs font-bold inline-flex items-center gap-2 transition-colors"
              >
                <span>ورود به بخش گارانتی</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 11b. Technical Knowledge Center & Official PDF Downloads Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#00D2F8] inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>مرکز دانش فنی و مستندات رسمی</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
              راهنمای انتخاب، نگهداری و کاتالوگ فنی آتا باتری
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="min-h-[38px] px-4 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>مشاهده مرکز دانش</span>
              <ArrowLeft className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
            </button>
            <a
              href={OFFICIAL_CATALOG_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-4 py-2 rounded-md bg-[#001325] border border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 text-xs font-bold text-[#D4AF37] inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>دانلود کاتالوگ رسمی (PDF)</span>
            </a>
          </div>
        </div>

        <RevealGroup className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {KNOWLEDGE_ARTICLES.slice(0, 3).map((article) => (
            <RevealItem key={article.id}>
              <article className="ata-card ata-card-interactive rounded-xl p-5 flex flex-col justify-between gap-4 h-full">
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-[#00D2F8]">
                    {article.categoryFa} · <span className="text-[#8294A6]">{article.readTimeFa}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#F2F6F8] leading-snug">
                    {article.titleFa}
                  </h3>
                  <p className="text-xs text-[#C4C6CD] leading-relaxed">{article.summaryFa}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="text-xs font-bold text-[#00D2F8] hover:underline inline-flex items-center gap-1 self-start"
                >
                  <span>مطالعه راهنمای فنی</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* 12. Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="ata-card rounded-xl p-8 sm:p-12 text-center space-y-5 border-[#202D3A]">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8] text-balance">
            برای استعلام قیمت روز، موجودی یا تحویل باتری فرسوده آماده‌اید؟
          </h2>
          <p className="text-sm text-[#C4C6CD] max-w-2xl mx-auto leading-relaxed">
            کارشناسان فروش و فنی {OFFICIAL_CONTACT.businessBrandFa} ({OFFICIAL_CONTACT.parentCompanyFa}
            ) پاسخگوی استعلام‌های خرد، عمده و سازمانی برندهای{' '}
            {getBrandNamesSummaryFa(BRAND_REGISTRY)} هستند.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[44px] px-6 py-3 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-sm font-bold transition-colors"
            >
              ارتباط با واحد فروش و پشتیبانی
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="min-h-[44px] px-6 py-3 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-sm font-semibold transition-colors"
            >
              بررسی کامل کاتالوگ محصولات
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  PhoneCall,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  HOLD_DOWN_SPECS,
  OFFICIAL_CATALOG_PDF_URL,
  UNAVAILABLE_LABEL,
  getBrandById,
  getWarrantyRuleForProduct,
  type BatteryProduct,
} from '../data/catalog';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import type { TradeInDraft } from '../utils/catalogLogic';
import { BatteryDiagram } from '../components/BatteryDiagram';
import { BatteryMediaFrame } from '../components/BrandMarks';
import { TradeInPanel } from '../components/TradeInPanel';
import {
  Accordion,
  Breadcrumb,
  EmptyState,
  Modal,
  SpecTable,
  Tabs,
  type SpecRow,
} from '../components/ui';
import { ScrollReveal } from '../components/motion';
import type { AppRoute } from '../components/Navbar';

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onInquireProduct: (product: BatteryProduct) => void;
  tradeIn: TradeInDraft;
  onChangeTradeIn: (next: TradeInDraft) => void;
  onAddNewBatteryWithTradeIn: (productId: string) => void;
}

type DetailTab = 'specs' | 'diagram' | 'warranty';

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  onNavigate,
  onAddToCart,
  onInquireProduct,
  tradeIn,
  onChangeTradeIn,
  onAddNewBatteryWithTradeIn,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('specs');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const matchedProduct = CATALOG_PRODUCTS.find((p) => p.id === productId);
  if (!matchedProduct) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <EmptyState
          title="محصول درخواستی در کاتالوگ فعلی یافت نشد"
          description="شناسه محصول مورد نظر در فهرست محصولات منتشرشده وجود ندارد. می‌توانید مدل‌های موجود را در کاتالوگ بررسی کنید."
          actionLabel="بازگشت به کاتالوگ محصولات"
          onAction={() => onNavigate('catalog')}
        />
      </div>
    );
  }
  const product = matchedProduct;
  const brandDef = getBrandById(product.brand, BRAND_REGISTRY);
  const holdDownInfo = product.holdDown
    ? HOLD_DOWN_SPECS.find((h) => h.code === product.holdDown)
    : undefined;
  const sameBrandRelated = CATALOG_PRODUCTS.filter(
    (p) => p.brand === product.brand && p.category === product.category && p.id !== product.id,
  );
  const crossBrandRelated = CATALOG_PRODUCTS.filter(
    (p) => p.brand !== product.brand && p.category === product.category && p.id !== product.id,
  );
  const relatedProducts = [...sameBrandRelated, ...crossBrandRelated].slice(0, 3);

  const isAutomotiveOrHeavy =
    product.category === 'automotive' || product.category === 'heavy-duty';

  const capLabel =
    typeof product.capacityAh === 'number' ? `${product.capacityAh} Ah` : UNAVAILABLE_LABEL;
  const ccaLabel = typeof product.cca === 'number' ? `${product.cca} A` : UNAVAILABLE_LABEL;
  const dimsLabel = product.dimensions
    ? `${product.dimensions.length} × ${product.dimensions.width} × ${product.dimensions.height} (TH: ${product.dimensions.totalHeight}) mm`
    : UNAVAILABLE_LABEL;
  const resolvedWarrantyFa = getWarrantyRuleForProduct(product, brandDef);

  const specRows: SpecRow[] = [
    {
      label: 'مجموعه عرضه‌کننده / هویت تجاری',
      value: `${product.parentCompany} · ${product.businessIdentity}`,
      ltr: false,
    },
    {
      label: 'برند محصول',
      value: brandDef ? `${brandDef.nameFa} (${brandDef.nameEn})` : product.brand,
      ltr: false,
      accent: 'cyan',
    },
    { label: 'کد مدل (Model)', value: product.modelCode, ltr: true, accent: 'cyan' },
    ...(product.caseType || isAutomotiveOrHeavy
      ? [
          {
            label: 'تیپ قالب (Type)',
            value: product.caseType ?? UNAVAILABLE_LABEL,
            ltr: Boolean(product.caseType),
          },
        ]
      : []),
    ...(product.constructionFa || product.construction || isAutomotiveOrHeavy
      ? [
          {
            label: 'ساختار (Sealed / non-Sealed)',
            value: product.constructionFa ?? product.construction ?? UNAVAILABLE_LABEL,
            ltr: false,
          },
        ]
      : []),
    {
      label: 'ولتاژ اسمی',
      value: typeof product.voltage === 'number' ? `${product.voltage} V` : UNAVAILABLE_LABEL,
      ltr: typeof product.voltage === 'number',
    },
    {
      label: 'ظرفیت (20HR, 25°C)',
      value: capLabel,
      ltr: typeof product.capacityAh === 'number',
    },
    ...(typeof product.cca === 'number' || isAutomotiveOrHeavy
      ? [
          {
            label: 'آمپر استارت سرد CCA (ISIRI/EN, -18°C)',
            value: ccaLabel,
            ltr: typeof product.cca === 'number',
          },
        ]
      : []),
    {
      label: 'وزن خالص',
      value: typeof product.weightKg === 'number' ? `${product.weightKg.toFixed(2)} kg` : UNAVAILABLE_LABEL,
      ltr: typeof product.weightKg === 'number',
    },
    ...(product.terminalType || isAutomotiveOrHeavy
      ? [
          {
            label: 'نوع قطب (Terminal Type)',
            value: product.terminalType ?? UNAVAILABLE_LABEL,
            ltr: Boolean(product.terminalType),
          },
        ]
      : []),
    ...(product.terminalLayout || isAutomotiveOrHeavy
      ? [
          {
            label: 'چیدمان قطب (Terminal Layout)',
            value: product.terminalLayout ?? UNAVAILABLE_LABEL,
            ltr: Boolean(product.terminalLayout),
          },
        ]
      : []),
    ...(product.holdDown || isAutomotiveOrHeavy
      ? [
          {
            label: 'پایه نگه‌دارنده (Hold Down)',
            value: product.holdDown ?? UNAVAILABLE_LABEL,
            ltr: Boolean(product.holdDown),
          },
        ]
      : []),
    ...(product.dimensions || isAutomotiveOrHeavy
      ? [
          {
            label: 'ابعاد کلی جدول (L × W × H / T.H)',
            value: dimsLabel,
            ltr: Boolean(product.dimensions),
          },
        ]
      : []),
    ...(product.customSpecs?.map((cs) => ({
      label: cs.labelFa,
      value: cs.value,
      ltr: Boolean(cs.ltr),
    })) ?? []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202D3A] pb-4 text-xs">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'کاتالوگ محصولات', onClick: () => onNavigate('catalog') },
            {
              label: `${product.modelCode}${
                typeof product.capacityAh === 'number' ? ` (${product.capacityAh} Ah)` : ''
              }`,
              ltr: true,
            },
          ]}
        />

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="text-[#C4C6CD] hover:text-[#00D2F8] inline-flex items-center gap-1.5 font-medium ata-btn-press"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>بازگشت به کاتالوگ</span>
        </button>
      </div>

      {/* Main Product Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: MOTION_DURATIONS.reveal * 0.85, ease: MOTION_EASE.precision }
          }
          className="lg:col-span-5 space-y-4"
        >
          <BatteryMediaFrame
            product={product}
            showLightSweep
            onZoom={() => setZoomOpen(true)}
            className="group"
          />

          <div className="ata-card rounded-lg p-4 space-y-2.5">
            <h2 className="text-xs font-bold text-[#00D2F8]">ویژگی‌های فنی درج‌شده در کاتالوگ</h2>
            <ul className="space-y-2 text-xs text-[#C4C6CD]">
              {product.highlightsFa.map((h) => (
                <li key={h} className="leading-relaxed">
                  · {h}
                </li>
              ))}
            </ul>
          </div>

          {/* Technical Downloads Section */}
          <div className="ata-card rounded-lg p-4 space-y-3 border-[#00D2F8]/30">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F2F6F8]">
              <FileText className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>مستندات و کاتالوگ فنی قابل دانلود</span>
            </div>
            <p className="text-[11px] text-[#8294A6] leading-relaxed">
              دریافت نسخه رسمی کاتالوگ PDF قلب صنعت جهان (شامل جدول مشخصات و ابعاد مدل‌های منتشرشده).
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={OFFICIAL_CATALOG_PDF_URL}
                download="Ghalb-Sanat-Jahan-ATA-Catalog.pdf"
                className="min-h-[36px] px-3 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#00D2F8] inline-flex items-center gap-1.5 ata-btn-press"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>دانلود کاتالوگ PDF</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('downloads')}
                className="min-h-[36px] px-3 py-1.5 rounded bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-xs text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 ata-btn-press"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مرکز دانلودها</span>
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: MOTION_DURATIONS.reveal * 0.85, delay: 0.06, ease: MOTION_EASE.precision }
          }
          className="lg:col-span-7 space-y-6"
        >
          <div className="ata-card rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs text-[#8294A6] flex flex-wrap items-center gap-2">
                <span className="text-[#00D2F8] font-semibold">
                  برند محصول: {brandDef ? `${brandDef.nameFa} (${brandDef.nameEn})` : product.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span>رده {product.categoryFa}</span>
                {typeof product.capacityAh === 'number' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-spec" dir="ltr">
                      {product.capacityAh} Ah
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">{product.nameFa}</h1>
              {product.modelDuplicateNote && (
                <p className="text-xs text-[#D4AF37]">{product.modelDuplicateNote}</p>
              )}
              {product.ccaNote && <p className="text-xs text-[#8294A6]">{product.ccaNote}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A]">
                <span className="block text-[11px] text-[#8294A6]">قیمت رسمی</span>
                <span className="text-sm font-bold text-[#D4AF37] mt-1 block">
                  {product.priceStatus}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A]">
                <span className="block text-[11px] text-[#8294A6]">وضعیت موجودی انبار</span>
                <span className="text-sm font-bold text-[#D4AF37] mt-1 block">
                  {product.inventoryStatus}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A]">
                <span className="block text-[11px] text-[#8294A6]">جریان استارت سرد (CCA)</span>
                <span className="font-spec text-sm font-bold text-[#00D2F8] mt-1 block" dir="ltr">
                  {typeof product.cca === 'number' ? `${product.cca} A (-18°C)` : UNAVAILABLE_LABEL}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onAddToCart(product.id)}
                className="min-h-[44px] flex-1 min-w-[180px] px-5 py-3 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-sm font-bold inline-flex items-center justify-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>افزودن به سبد درخواست</span>
              </button>

              <button
                type="button"
                onClick={() => onInquireProduct(product)}
                className="min-h-[44px] flex-1 min-w-[180px] px-5 py-3 rounded-md bg-[#0D1B2A] border border-[#D4AF37]/60 hover:bg-[#D4AF37]/10 text-[#D4AF37] text-sm font-bold inline-flex items-center justify-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>استعلام قیمت و موجودی این مدل</span>
              </button>
            </div>
          </div>

          {/* Animated Technical Panel Switcher */}
          <div className="space-y-4">
            <Tabs<DetailTab>
              ariaLabel="بخش‌های اطلاعات فنی محصول"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { id: 'specs', label: 'جدول مشخصات کاتالوگ' },
                { id: 'diagram', label: 'نقشه ابعاد و قطب‌ها' },
                { id: 'warranty', label: 'گارانتی، پایه و سازگاری' },
              ]}
            />

            <AnimatePresence mode="wait">
              {activeTab === 'specs' && (
                <motion.div
                  key="specs"
                  role="tabpanel"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                  }
                >
                  <SpecTable title="جدول مشخصات فنی کاتالوگ" rows={specRows} />
                </motion.div>
              )}

              {activeTab === 'diagram' && (
                <motion.div
                  key="diagram"
                  role="tabpanel"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                  }
                >
                  <BatteryDiagram product={product} />
                </motion.div>
              )}

              {activeTab === 'warranty' && (
                <motion.div
                  key="warranty"
                  role="tabpanel"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                  }
                  className="grid grid-cols-1 gap-4"
                >
                  <div className="ata-card rounded-xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
                      <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      <span>سازگاری خودرویی</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#F2F6F8]">
                      وضعیت: {product.vehicleCompatibilityStatus}
                    </h3>
                    <p className="text-xs text-[#C4C6CD] leading-relaxed">
                      فهرست تاییدشده خودروهای سازگار برای این مدل در داده‌های فعلی ثبت نشده است.
                      پیش از نصب، تطبیق قالب (
                      <span className="font-spec" dir="ltr">
                        {product.caseType ?? UNAVAILABLE_LABEL}
                      </span>
                      )، پایه{' '}
                      <span className="font-spec" dir="ltr">
                        {product.holdDown ?? UNAVAILABLE_LABEL}
                      </span>{' '}
                      و چیدمان قطب توسط کارشناس بررسی می‌گردد.
                    </p>
                  </div>

                  <div className="ata-card rounded-xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>اطلاعات گارانتی و استاندارد</span>
                    </div>
                    <p className="text-xs text-[#C4C6CD] leading-relaxed">
                      {resolvedWarrantyFa}
                    </p>
                    {product.standardRef && (
                      <p className="text-[11px] text-[#8294A6]">{product.standardRef}</p>
                    )}
                  </div>

                  <div className="ata-card rounded-xl p-5 space-y-2">
                    <div className="text-xs font-semibold text-[#00D2F8]">
                      اطلاعات فنی پایه نگه‌دارنده (
                      <span className="font-spec" dir="ltr">
                        {product.holdDown ?? UNAVAILABLE_LABEL}
                      </span>
                      )
                    </div>
                    <p className="text-xs text-[#C4C6CD] leading-relaxed">
                      {holdDownInfo
                        ? `${holdDownInfo.detailsFa} (سری ${holdDownInfo.series})`
                        : 'مطابق استاندارد ابعادی کاتالوگ رسمی محصول'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Trade-In Offer Bound to Current Product */}
      <ScrollReveal>
        <TradeInPanel
          mode="standalone"
          lockedProduct={product}
          tradeIn={{ ...tradeIn, targetBrand: product.brand, targetProductId: product.id }}
          onChangeTradeIn={onChangeTradeIn}
          onAddNewBatteryWithTradeIn={onAddNewBatteryWithTradeIn}
        />
      </ScrollReveal>

      {/* Expandable FAQ */}
      {product.faqs.length > 0 && (
        <ScrollReveal className="ata-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#F2F6F8]">پرسش‌های متداول فنی این محصول</h2>
          <Accordion
            items={product.faqs.map((faq) => ({
              title: faq.q,
              content: faq.a,
            }))}
            defaultOpenIndex={0}
          />
        </ScrollReveal>
      )}

      {/* Related Catalog Models */}
      {relatedProducts.length > 0 && (
        <ScrollReveal className="space-y-4">
          <h2 className="text-lg font-bold text-[#F2F6F8]">سایر مدل‌های هم‌رده در کاتالوگ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                className="ata-card ata-card-interactive rounded-lg p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="font-spec text-xs text-[#00D2F8]" dir="ltr">
                    {rel.brand} · {rel.modelCode}
                    {typeof rel.capacityAh === 'number' ? ` · ${rel.capacityAh} Ah` : ''}
                  </div>
                  <h3 className="text-sm font-bold text-[#F2F6F8]">{rel.nameFa}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('product', rel.id)}
                  className="min-h-[38px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] ata-btn-press"
                >
                  مشاهده مشخصات فنی
                </button>
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* High-Detail Image Zoom Modal */}
      {product.image && (
        <Modal
          open={zoomOpen}
          onClose={() => setZoomOpen(false)}
          title={`نمایش بزرگنمایی‌شده ${product.shortTitleFa}`}
          subtitle={`برند ${product.brand} · کد مدل ${product.modelCode} · ${capLabel}`}
          maxWidthClass="max-w-3xl"
          testId="product-zoom-modal"
        >
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-[#202D3A] bg-[#030F1B] aspect-[16/10] flex items-center justify-center">
              <img
                src={product.image}
                alt={`${product.nameFa} - نمای بزرگنمایی‌شده`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4C6CD]">
              <span>
                ابعاد جدول:{' '}
                <span className="font-spec text-[#00D2F8]" dir="ltr">
                  {dimsLabel}
                </span>
              </span>
              <span>
                تیپ قالب:{' '}
                <span className="font-spec text-[#F2F6F8]" dir="ltr">
                  {product.caseType ? `Type ${product.caseType}` : UNAVAILABLE_LABEL} ·{' '}
                  {product.holdDown ?? UNAVAILABLE_LABEL}
                </span>
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

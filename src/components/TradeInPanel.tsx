import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, ImagePlus, Info, RefreshCw, ShoppingBag, Trash2 } from 'lucide-react';
import {
  CATALOG_CAPACITIES,
  TRADE_IN_POLICY,
  ZIMA_CATALOG,
  type BatteryProduct,
  type ProductBrand,
} from '../data/catalog';
import {
  buildTradeInInvoiceSummary,
  validateAttachmentFile,
  validateIranianMobile,
  type OldBatteryCategory,
  type TradeInDraft,
} from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';

interface TradeInPanelProps {
  mode: 'standalone' | 'cart';
  tradeIn: TradeInDraft;
  onChangeTradeIn: (next: TradeInDraft) => void;
  lockedProduct?: BatteryProduct;
  onAddNewBatteryWithTradeIn?: (productId: string) => void;
}

export const TradeInPanel: React.FC<TradeInPanelProps> = ({
  mode,
  tradeIn,
  onChangeTradeIn,
  lockedProduct,
  onAddNewBatteryWithTradeIn,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [formError, setFormError] = useState('');
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState('');
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const selectedProduct =
    lockedProduct ??
    ZIMA_CATALOG.find((p) => p.id === tradeIn.targetProductId) ??
    ZIMA_CATALOG[2];

  const invoiceSummary = buildTradeInInvoiceSummary(
    mode === 'cart' ? tradeIn : { ...tradeIn, enabled: true },
  );

  const handleBrandSelect = (brand: ProductBrand) => {
    onChangeTradeIn({
      ...tradeIn,
      targetBrand: brand,
      targetProductId: brand === 'ZIMA' ? selectedProduct.id : '',
    });
    setPreviewSubmitted(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAttachmentFile(file, 'image');
    if (!check.valid) {
      setPhotoError(check.errorFa ?? 'فایل تصویر نامعتبر است.');
      return;
    }
    setPhotoError('');
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    onChangeTradeIn({ ...tradeIn, photoName: file.name });
  };

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(null);
    setPhotoError('');
    onChangeTradeIn({ ...tradeIn, photoName: undefined });
  };

  const handleStandaloneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setFormError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    setFormError('');
    onChangeTradeIn({ ...tradeIn, enabled: true });
    setPreviewSubmitted(true);
  };

  return (
    <section
      aria-label={TRADE_IN_POLICY.titleFa}
      data-testid={`trade-in-panel-${mode}`}
      className="ata-card rounded-xl p-6 sm:p-8 border-[#D4AF37]/45 bg-gradient-to-l from-[#001325] via-[#07111D] to-[#001325] space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202D3A] pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D4AF37]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{TRADE_IN_POLICY.titleFa}</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-[#F2F6F8]">
            {TRADE_IN_POLICY.headlineFa}
          </h2>
        </div>

        {mode === 'cart' && (
          <button
            type="button"
            role="switch"
            aria-checked={tradeIn.enabled}
            data-testid="cart-tradein-toggle"
            onClick={() => onChangeTradeIn({ ...tradeIn, enabled: !tradeIn.enabled })}
            className={`min-h-[42px] px-4 py-2 rounded-md border text-xs font-bold transition-colors shrink-0 ${
              tradeIn.enabled
                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#001325]'
                : 'bg-[#07111D] border-[#202D3A] hover:border-[#D4AF37] text-[#F2F6F8]'
            }`}
          >
            {tradeIn.enabled ? 'تعویض باتری فرسوده فعال است ✓' : 'فعال‌سازی تعویض باتری فرسوده'}
          </button>
        )}
      </div>

      {/* Policy Honesty Notice */}
      <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#D4AF37]/35 flex items-start gap-2.5 text-xs text-[#C4C6CD]">
        <Info className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-[#F2F6F8]">{TRADE_IN_POLICY.expertNoteFa}</strong> بدون کارشناسی
          حضوری یا بررسی سلامت و ظرفیت واقعی باتری فرسوده، مبلغ ریالی یا فرمول ثابتی درج نمی‌شود.
        </p>
      </div>

      {/* Form / Configuration Grid */}
      <AnimatePresence initial={false}>
        {(mode === 'standalone' || tradeIn.enabled) && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }
            }
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs (Cols 1-8) */}
          <div className="lg:col-span-8 space-y-4">
            {mode === 'standalone' && !lockedProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs text-[#C4C6CD] mb-1.5">برند باتری جدید</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['ZIMA', 'ASA'] as ProductBrand[]).map((br) => (
                      <button
                        key={br}
                        type="button"
                        onClick={() => handleBrandSelect(br)}
                        className={`h-10 rounded-md border text-xs font-bold transition-colors ${
                          tradeIn.targetBrand === br
                            ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                            : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD]'
                        }`}
                      >
                        {br === 'ZIMA' ? 'زیما (ZIMA)' : 'آسا (ASA)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="tradein-new-model" className="block text-xs text-[#C4C6CD] mb-1.5">
                    مدل باتری جدید انتخابی
                  </label>
                  {tradeIn.targetBrand === 'ZIMA' ? (
                    <select
                      id="tradein-new-model"
                      value={selectedProduct.id}
                      onChange={(e) =>
                        onChangeTradeIn({ ...tradeIn, targetProductId: e.target.value })
                      }
                      className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                    >
                      {ZIMA_CATALOG.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.shortTitleFa} — {p.capacityAh} Ah
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="h-10 px-3 rounded-md bg-[#07111D] border border-[#D4AF37]/40 flex items-center text-xs text-[#D4AF37]">
                      مدل‌های برند آسا (ASA) نیازمند استعلام کارشناس است
                    </div>
                  )}
                </div>
              </div>
            )}

            {lockedProduct && (
              <div className="p-3 rounded-md bg-[#07111D] border border-[#00D2F8]/35 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#8294A6]">باتری جدید انتخابی شما:</span>
                <span className="font-bold text-[#F2F6F8]">
                  {lockedProduct.shortTitleFa} ({lockedProduct.capacityAh} Ah)
                </span>
              </div>
            )}

            {/* Old Battery Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`tradein-old-cat-${mode}`} className="block text-xs text-[#C4C6CD] mb-1.5">
                  رده باتری فرسوده تحویلی
                </label>
                <select
                  id={`tradein-old-cat-${mode}`}
                  value={tradeIn.oldCategory}
                  onChange={(e) =>
                    onChangeTradeIn({
                      ...tradeIn,
                      oldCategory: e.target.value as OldBatteryCategory,
                    })
                  }
                  className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                >
                  <option value="automotive">سواری</option>
                  <option value="heavy-duty">سنگین / تجاری</option>
                  <option value="unknown">نامشخص / بررسی توسط کارشناس</option>
                </select>
              </div>

              <div>
                <label htmlFor={`tradein-old-ah-${mode}`} className="block text-xs text-[#C4C6CD] mb-1.5">
                  ظرفیت تقریبی باتری فرسوده (Ah)
                </label>
                <select
                  id={`tradein-old-ah-${mode}`}
                  value={String(tradeIn.oldCapacityAh)}
                  onChange={(e) =>
                    onChangeTradeIn({
                      ...tradeIn,
                      oldCapacityAh:
                        e.target.value === 'unknown' ? 'unknown' : Number(e.target.value),
                    })
                  }
                  className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                >
                  <option value="unknown">{TRADE_IN_POLICY.unknownCapacityLabel}</option>
                  {CATALOG_CAPACITIES.map((cap) => (
                    <option key={cap} value={cap}>
                      {cap} Ah
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor={`tradein-notes-${mode}`} className="block text-xs text-[#C4C6CD] mb-1.5">
                وضعیت ظاهری یا توضیحات باتری فرسوده (اختیاری)
              </label>
              <input
                id={`tradein-notes-${mode}`}
                type="text"
                value={tradeIn.oldConditionNotes}
                onChange={(e) =>
                  onChangeTradeIn({ ...tradeIn, oldConditionNotes: e.target.value })
                }
                placeholder="مثال: بدنه سالم است / تاریخ مصرف گذشته / نام برند قبلی..."
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
              />
            </div>

            {/* Client-Side Optional Old Battery Photo Upload Preview */}
            <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#C4C6CD] inline-flex items-center gap-1.5">
                  <ImagePlus className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                  <span>تصویر باتری فرسوده (پیش‌نمایش محلی مرورگر — اختیاری)</span>
                </span>
                <label
                  htmlFor={`tradein-photo-${mode}`}
                  className="cursor-pointer min-h-[32px] px-3 py-1 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#00D2F8] font-semibold inline-flex items-center"
                >
                  انتخاب تصویر
                </label>
                <input
                  id={`tradein-photo-${mode}`}
                  data-testid={`tradein-photo-input-${mode}`}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </div>

              {photoError && (
                <p role="alert" className="text-[11px] text-[#ffb4ab]">
                  {photoError}
                </p>
              )}

              {(photoPreviewUrl || tradeIn.photoName) && (
                <div className="flex items-center justify-between gap-3 p-2 rounded bg-[#001325] border border-[#202D3A] text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {photoPreviewUrl && (
                      <img
                        src={photoPreviewUrl}
                        alt="پیش‌نمایش تصویر باتری فرسوده"
                        className="h-10 w-10 rounded object-cover border border-[#202D3A] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[#F2F6F8] truncate font-spec" dir="ltr">
                        {tradeIn.photoName}
                      </div>
                      <div className="text-[10px] text-[#8294A6]">
                        ارسال نهایی فایل به سرور پس از راه‌اندازی بک‌اند فعال می‌شود
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    aria-label="حذف تصویر پیوست‌شده"
                    className="p-1.5 text-[#8294A6] hover:text-[#ffb4ab]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {mode === 'standalone' && (
              <form onSubmit={handleStandaloneSubmit} className="space-y-3 pt-2 border-t border-[#202D3A]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="tradein-customer-name" className="block text-xs text-[#8294A6] mb-1">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      id="tradein-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="نام کامل"
                      className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="tradein-customer-phone" className="block text-xs text-[#8294A6] mb-1">
                      شماره موبایل *
                    </label>
                    <input
                      id="tradein-customer-phone"
                      type="tel"
                      dir="ltr"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="09123456789"
                      className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                    />
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#ffb4ab]">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    data-testid="tradein-submit-btn"
                    className="min-h-[42px] px-5 py-2 rounded-md bg-[#D4AF37] hover:bg-[#E0BE52] text-[#001325] text-xs font-bold transition-colors"
                  >
                    ثبت درخواست ارزیابی و تعویض باتری
                  </button>

                  {onAddNewBatteryWithTradeIn && tradeIn.targetBrand === 'ZIMA' && (
                    <button
                      type="button"
                      data-testid="tradein-attach-cart-btn"
                      onClick={() => {
                        onChangeTradeIn({
                          ...tradeIn,
                          enabled: true,
                          targetProductId: selectedProduct.id,
                        });
                        onAddNewBatteryWithTradeIn(selectedProduct.id);
                      }}
                      className="min-h-[42px] px-5 py-2 rounded-md bg-[#0D1B2A] border border-[#00D2F8]/60 hover:bg-[#00D2F8]/10 text-[#00D2F8] text-xs font-bold inline-flex items-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>افزودن باتری جدید + پیوست تعویض به سبد</span>
                    </button>
                  )}
                </div>

                {previewSubmitted && (
                  <div
                    data-testid="tradein-preview-confirmation"
                    className="p-3.5 rounded-lg bg-[#07111D] border border-[#00D2F8]/50 text-xs text-[#C4C6CD] space-y-1"
                  >
                    <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>پیش‌نمایش درخواست تعویض باتری فرسوده ثبت شد</span>
                    </div>
                    <p>
                      درخواست شما بدون محاسبه خودکار مبلغ آماده شده است. مبلغ نهایی پس از بررسی کارشناسی
                      باتری فرسوده مشخص و از فاکتور جدید کسر می‌گردد.
                    </p>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Transparent Invoice Breakdown Card (Cols 9-12) */}
          <div className="lg:col-span-4 p-5 rounded-xl bg-[#07111D] border border-[#202D3A] space-y-3">
            <h3 className="text-xs font-bold text-[#00D2F8] border-b border-[#202D3A] pb-2.5">
              تفکیک شفاف فاکتور طرح تعویض
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#8294A6]">قیمت باتری جدید:</dt>
                <dd className="font-bold text-[#D4AF37]">{invoiceSummary.newBatteryPriceStatus}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#8294A6]">اعتبار باتری فرسوده:</dt>
                <dd className="font-bold text-[#00D2F8]">{invoiceSummary.tradeInCreditStatus}</dd>
              </div>
              <div className="pt-2 border-t border-[#202D3A] flex flex-col gap-1">
                <dt className="text-[#8294A6]">مبلغ قابل پرداخت نهایی:</dt>
                <dd className="font-bold text-[#F2F6F8]">{invoiceSummary.finalPayableStatus}</dd>
              </div>
              </dl>
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

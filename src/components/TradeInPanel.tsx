import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, ImagePlus, Info, RefreshCw, ShoppingBag, Trash2 } from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  USED_BATTERY_COMMON_AH_PRESETS,
  USED_BATTERY_PURCHASE_POLICY,
  getBrandById,
  getBrandProducts,
  type BatteryProduct,
  type ProductBrand,
} from '../data/catalog';
import {
  buildTradeInInvoiceSummary,
  normalizeSearchText,
  validateAttachmentFile,
  validateIranianMobile,
  type OldBatteryCategory,
  type TradeInDraft,
  type UsedBatteryBrandSelection,
  type UsedBatteryServiceMode,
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
  const [customAhInput, setCustomAhInput] = useState<string>(() =>
    typeof tradeIn.oldCapacityAh === 'number' ? String(tradeIn.oldCapacityAh) : '',
  );
  const [ahInputError, setAhInputError] = useState<string>('');
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    if (typeof tradeIn.oldCapacityAh === 'number') {
      setCustomAhInput(String(tradeIn.oldCapacityAh));
      setAhInputError('');
    }
  }, [tradeIn.oldCapacityAh]);

  const effectiveServiceMode: UsedBatteryServiceMode =
    mode === 'cart' || lockedProduct ? 'trade-in-with-new' : tradeIn.serviceMode;

  const targetBrandDef = getBrandById(tradeIn.targetBrand);
  const targetBrandProducts = getBrandProducts(tradeIn.targetBrand, CATALOG_PRODUCTS);
  const hasPublishedTargetProducts =
    targetBrandDef?.publicationStatus === 'published' && targetBrandProducts.length > 0;

  const selectedProduct =
    lockedProduct ??
    targetBrandProducts.find((p) => p.id === tradeIn.targetProductId) ??
    targetBrandProducts[0] ??
    CATALOG_PRODUCTS[0];

  const isTradeInIncluded =
    mode === 'cart' ? tradeIn.enabled : effectiveServiceMode === 'trade-in-with-new';

  const invoiceSummary = buildTradeInInvoiceSummary(
    mode === 'cart'
      ? { ...tradeIn, serviceMode: 'trade-in-with-new' }
      : { ...tradeIn, enabled: isTradeInIncluded, serviceMode: effectiveServiceMode },
  );

  const handleServiceModeChange = (nextMode: UsedBatteryServiceMode) => {
    onChangeTradeIn({ ...tradeIn, serviceMode: nextMode });
    setPreviewSubmitted(false);
  };

  const handleTargetBrandSelect = (brandId: ProductBrand) => {
    const brandProducts = getBrandProducts(brandId, CATALOG_PRODUCTS);
    onChangeTradeIn({
      ...tradeIn,
      targetBrand: brandId,
      targetProductId: brandProducts[0]?.id ?? '',
    });
    setPreviewSubmitted(false);
  };

  const handleUsedBrandSelect = (val: UsedBatteryBrandSelection) => {
    onChangeTradeIn({
      ...tradeIn,
      usedBrandSelection: val,
    });
    setPreviewSubmitted(false);
  };

  const handleCustomAhChange = (raw: string) => {
    setCustomAhInput(raw);
    const normalized = normalizeSearchText(raw).replace(/[^\d.]/g, '');
    if (!normalized) {
      setAhInputError('');
      onChangeTradeIn({ ...tradeIn, oldCapacityAh: 'unknown' });
      return;
    }
    const num = Number(normalized);
    if (!Number.isFinite(num) || num <= 0 || num > 2000) {
      setAhInputError('لطفاً ظرفیت بین ۱ تا ۲۰۰۰ آمپرساعت وارد کنید یا گزینه نامشخص را انتخاب نمایید.');
      onChangeTradeIn({ ...tradeIn, oldCapacityAh: 'unknown' });
      return;
    }
    setAhInputError('');
    onChangeTradeIn({ ...tradeIn, oldCapacityAh: Math.round(num) });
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
      aria-label={USED_BATTERY_PURCHASE_POLICY.titleFa}
      data-testid={`trade-in-panel-${mode}`}
      className="ata-card rounded-xl p-6 sm:p-8 border-[#D4AF37]/45 bg-gradient-to-l from-[#001325] via-[#07111D] to-[#001325] space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202D3A] pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D4AF37]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{USED_BATTERY_PURCHASE_POLICY.titleFa}</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-[#F2F6F8]">
            {USED_BATTERY_PURCHASE_POLICY.headlineFa}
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
            {tradeIn.enabled ? 'تحویل باتری فرسوده فعال است ✓' : 'تحویل باتری فرسوده همراه خرید'}
          </button>
        )}
      </div>

      {/* Company-Wide Policy Statement */}
      <div
        data-testid="used-battery-policy-banner"
        className="p-3.5 rounded-lg bg-[#07111D] border border-[#D4AF37]/35 flex items-start gap-2.5 text-xs text-[#C4C6CD]"
      >
        <Info className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-[#F2F6F8]">
            {USED_BATTERY_PURCHASE_POLICY.policyStatementFa}
          </strong>{' '}
          لازم نیست برند باتری فرسوده با برند باتری جدید یکی باشد و در صورت نامشخص بودن برند نیز
          ثبت درخواست امکان‌پذیر است.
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
              <div className="lg:col-span-8 space-y-5">
                {/* Allowed Modes Switcher: New Battery Only OR New Battery + Used Battery Trade-In */}
                {mode === 'standalone' && !lockedProduct && (
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[#C4C6CD]">
                      نحوه خرید باتری:
                    </span>
                    <div
                      role="group"
                      aria-label="نحوه خرید باتری"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      <button
                        type="button"
                        data-testid="tradein-intent-new-only"
                        aria-pressed={effectiveServiceMode === 'new-only'}
                        onClick={() => handleServiceModeChange('new-only')}
                        className={`min-h-[42px] px-3.5 py-2 rounded-md border text-xs font-bold text-right transition-colors ${
                          effectiveServiceMode === 'new-only'
                            ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                            : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                        }`}
                      >
                        خرید باتری جدید
                      </button>
                      <button
                        type="button"
                        data-testid="tradein-intent-tradein"
                        aria-pressed={effectiveServiceMode === 'trade-in-with-new'}
                        onClick={() => handleServiceModeChange('trade-in-with-new')}
                        className={`min-h-[42px] px-3.5 py-2 rounded-md border text-xs font-bold text-right transition-colors ${
                          effectiveServiceMode === 'trade-in-with-new'
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                            : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                        }`}
                      >
                        خرید باتری جدید همراه با تحویل باتری فرسوده
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP A: Used Battery Details (shown ONLY when trade-in-with-new is active) */}
                {effectiveServiceMode === 'trade-in-with-new' && (
                <div
                  data-testid={`tradein-used-fields-${mode}`}
                  className="p-4 sm:p-5 rounded-xl bg-[#07111D]/85 border border-[#202D3A] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202D3A] pb-2.5">
                    <h3 className="text-xs sm:text-sm font-bold text-[#D4AF37]">
                      مشخصات باتری فرسوده تحویلی (پذیرش تمام برندها)
                    </h3>
                    <span className="text-[11px] text-[#8294A6]">
                      در صورت نامشخص بودن برند یا آمپر، ثبت درخواست باز هم مجاز است
                    </span>
                  </div>

                  {/* Used Battery Brand Selector + Optional Custom Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`tradein-used-brand-${mode}`}
                        className="block text-xs text-[#C4C6CD] mb-1.5"
                      >
                        برند باتری فرسوده فعلی شما
                      </label>
                      <select
                        id={`tradein-used-brand-${mode}`}
                        data-testid={`tradein-used-brand-${mode}`}
                        value={tradeIn.usedBrandSelection}
                        onChange={(e) =>
                          handleUsedBrandSelect(e.target.value as UsedBatteryBrandSelection)
                        }
                        className="w-full h-10 bg-[#030B14] border border-[#202D3A] focus:border-[#D4AF37] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                      >
                        <option value="other">{USED_BATTERY_PURCHASE_POLICY.otherBrandLabel}</option>
                        <option value="unknown">
                          {USED_BATTERY_PURCHASE_POLICY.unknownBrandLabel}
                        </option>
                        {BRAND_REGISTRY.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.nameFa} ({b.nameEn})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`tradein-used-custom-brand-${mode}`}
                        className="block text-xs text-[#C4C6CD] mb-1.5"
                      >
                        نام برند یا مدل دقیق روی برچسب (اختیاری)
                      </label>
                      <input
                        id={`tradein-used-custom-brand-${mode}`}
                        data-testid={`tradein-used-custom-brand-${mode}`}
                        type="text"
                        value={tradeIn.usedCustomBrandName}
                        onChange={(e) =>
                          onChangeTradeIn({ ...tradeIn, usedCustomBrandName: e.target.value })
                        }
                        placeholder="مثال: صبا / سپاهان / برنا / یا نامشخص"
                        className="w-full h-10 bg-[#030B14] border border-[#202D3A] focus:border-[#D4AF37] rounded-md px-3 text-xs text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Used Battery Category & Capacity (Ah) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`tradein-old-cat-${mode}`}
                        className="block text-xs text-[#C4C6CD] mb-1.5"
                      >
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
                        className="w-full h-10 bg-[#030B14] border border-[#202D3A] focus:border-[#D4AF37] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                      >
                        <option value="automotive">خودرو سواری</option>
                        <option value="heavy-duty">سنگین / تجاری</option>
                        <option value="motorcycle">موتورسیکلت</option>
                        <option value="unknown">نامشخص / بررسی توسط کارشناس</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`tradein-old-ah-${mode}`}
                        className="block text-xs text-[#C4C6CD] mb-1.5"
                      >
                        ظرفیت آمپرساعت باتری فرسوده (Ah)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id={`tradein-old-ah-${mode}`}
                          data-testid={`tradein-old-ah-input-${mode}`}
                          type="number"
                          min={1}
                          max={2000}
                          dir="ltr"
                          value={customAhInput}
                          onChange={(e) => handleCustomAhChange(e.target.value)}
                          placeholder="مثلاً 60 یا 90"
                          className="w-28 sm:w-32 h-10 bg-[#030B14] border border-[#202D3A] focus:border-[#D4AF37] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCustomAhInput('');
                            setAhInputError('');
                            onChangeTradeIn({ ...tradeIn, oldCapacityAh: 'unknown' });
                          }}
                          className={`flex-1 h-10 px-2.5 rounded-md border text-[11px] font-semibold transition-colors ${
                            tradeIn.oldCapacityAh === 'unknown'
                              ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                              : 'bg-[#030B14] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                          }`}
                        >
                          {USED_BATTERY_PURCHASE_POLICY.unknownCapacityLabel}
                        </button>
                      </div>
                      {ahInputError && (
                        <p role="alert" className="text-[11px] text-[#ffb4ab] mt-1.5">
                          {ahInputError}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick Ah Capacity Chips */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] text-[#8294A6]">
                      انتخاب سریع آمپرساعت رایج (یا عدد دلخواه را در کادر بالا وارد کنید):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {USED_BATTERY_COMMON_AH_PRESETS.map((ah) => {
                        const isSelected = tradeIn.oldCapacityAh === ah;
                        return (
                          <button
                            key={ah}
                            type="button"
                            dir="ltr"
                            onClick={() => {
                              setCustomAhInput(String(ah));
                              onChangeTradeIn({ ...tradeIn, oldCapacityAh: ah });
                            }}
                            className={`min-h-[30px] px-2.5 py-1 rounded border font-spec text-[11px] font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#001325]'
                                : 'bg-[#030B14] border-[#202D3A] text-[#C4C6CD] hover:border-[#D4AF37]/60 hover:text-[#F2F6F8]'
                            }`}
                          >
                            {ah} Ah
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                )}

                {/* STEP B: New Battery Selection (Always required in both modes) */}
                {mode === 'standalone' && !lockedProduct && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs text-[#C4C6CD] mb-1.5">
                          برند باتری جدید درخواستی
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {BRAND_REGISTRY.map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => handleTargetBrandSelect(b.id)}
                              className={`flex-1 min-w-[110px] h-10 px-3 rounded-md border text-xs font-bold transition-colors ${
                                tradeIn.targetBrand === b.id
                                  ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                                  : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD]'
                              }`}
                            >
                              {b.nameFa} ({b.nameEn})
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="tradein-new-model"
                          className="block text-xs text-[#C4C6CD] mb-1.5"
                        >
                          مدل باتری جدید انتخابی
                        </label>
                        {hasPublishedTargetProducts ? (
                          <select
                            id="tradein-new-model"
                            value={selectedProduct?.id ?? ''}
                            onChange={(e) =>
                              onChangeTradeIn({ ...tradeIn, targetProductId: e.target.value })
                            }
                            className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                          >
                            {targetBrandProducts.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.shortTitleFa}
                                {typeof p.capacityAh === 'number' ? ` — ${p.capacityAh} Ah` : ''}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="h-10 px-3 rounded-md bg-[#07111D] border border-[#D4AF37]/40 flex items-center text-xs text-[#D4AF37]">
                            مدل‌های برند {targetBrandDef?.nameFa ?? tradeIn.targetBrand} (
                            {targetBrandDef?.nameEn ?? tradeIn.targetBrand}) نیازمند استعلام کارشناس است
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                {lockedProduct && (
                  <div className="p-3 rounded-md bg-[#07111D] border border-[#00D2F8]/35 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#8294A6]">باتری جدید انتخابی شما:</span>
                    <span className="font-bold text-[#F2F6F8]">
                      {lockedProduct.shortTitleFa}
                      {typeof lockedProduct.capacityAh === 'number'
                        ? ` (${lockedProduct.capacityAh} Ah)`
                        : ''}
                    </span>
                  </div>
                )}

                {effectiveServiceMode === 'trade-in-with-new' && (
                  <>
                    <div>
                      <label
                        htmlFor={`tradein-notes-${mode}`}
                        className="block text-xs text-[#C4C6CD] mb-1.5"
                      >
                        وضعیت ظاهری یا توضیحات باتری فرسوده (اختیاری)
                      </label>
                      <input
                        id={`tradein-notes-${mode}`}
                        type="text"
                        value={tradeIn.oldConditionNotes}
                        onChange={(e) =>
                          onChangeTradeIn({ ...tradeIn, oldConditionNotes: e.target.value })
                        }
                        placeholder="مثال: بدنه سالم است / ولتاژ افت کرده / اطلاعات تکمیلی..."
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
                  </>
                )}

                {mode === 'standalone' && (
                  <form
                    onSubmit={handleStandaloneSubmit}
                    className="space-y-3 pt-2 border-t border-[#202D3A]"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="tradein-customer-name"
                          className="block text-xs text-[#8294A6] mb-1"
                        >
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
                        <label
                          htmlFor="tradein-customer-phone"
                          className="block text-xs text-[#8294A6] mb-1"
                        >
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
                        {effectiveServiceMode === 'new-only'
                          ? 'ثبت درخواست خرید باتری جدید'
                          : 'ثبت درخواست خرید همراه با تحویل باتری فرسوده'}
                      </button>

                      {onAddNewBatteryWithTradeIn &&
                        effectiveServiceMode === 'trade-in-with-new' &&
                        hasPublishedTargetProducts &&
                        selectedProduct && (
                          <button
                            type="button"
                            data-testid="tradein-attach-cart-btn"
                            onClick={() => {
                              onChangeTradeIn({
                                ...tradeIn,
                                enabled: true,
                                serviceMode: 'trade-in-with-new',
                                targetProductId: selectedProduct.id,
                              });
                              onAddNewBatteryWithTradeIn(selectedProduct.id);
                            }}
                            className="min-h-[42px] px-5 py-2 rounded-md bg-[#0D1B2A] border border-[#00D2F8]/60 hover:bg-[#00D2F8]/10 text-[#00D2F8] text-xs font-bold inline-flex items-center gap-2 transition-colors"
                          >
                            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                            <span>افزودن باتری جدید + پیوست تحویل فرسوده به سبد</span>
                          </button>
                        )}
                    </div>

                    {previewSubmitted && (
                      <div
                        data-testid="tradein-preview-confirmation"
                        className="p-3.5 rounded-lg bg-[#07111D] border border-[#00D2F8]/50 text-xs text-[#C4C6CD] space-y-1.5"
                      >
                        <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {effectiveServiceMode === 'new-only'
                              ? 'پیش‌نمایش درخواست خرید باتری جدید ثبت شد'
                              : 'پیش‌نمایش درخواست خرید همراه با تحویل باتری فرسوده ثبت شد'}
                          </span>
                        </div>
                        <p className="leading-relaxed">
                          {effectiveServiceMode === 'trade-in-with-new' ? (
                            <>
                              باتری فرسوده:{' '}
                              <strong className="text-[#F2F6F8]">
                                {invoiceSummary.usedBrandSummaryFa}
                              </strong>{' '}
                              · ظرفیت:{' '}
                              <strong className="text-[#F2F6F8]">
                                {invoiceSummary.usedCapacitySummaryFa}
                              </strong>{' '}
                              — وضعیت ارزش‌گذاری:{' '}
                              <strong className="text-[#D4AF37]">
                                {invoiceSummary.tradeInCreditStatus}
                              </strong>
                              .
                            </>
                          ) : (
                            <>
                              نوع درخواست:{' '}
                              <strong className="text-[#F2F6F8]">خرید باتری جدید</strong> — وضعیت
                              قیمت:{' '}
                              <strong className="text-[#D4AF37]">
                                {invoiceSummary.newBatteryPriceStatus}
                              </strong>
                              .
                            </>
                          )}
                        </p>
                      </div>
                    )}
                  </form>
                )}
              </div>

              {/* Transparent Breakdown Card (Cols 9-12) */}
              <div className="lg:col-span-4 p-5 rounded-xl bg-[#07111D] border border-[#202D3A] space-y-3">
                <h3 className="text-xs font-bold text-[#00D2F8] border-b border-[#202D3A] pb-2.5">
                  خلاصه وضعیت درخواست و فاکتور
                </h3>
                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <dt className="text-[#8294A6] shrink-0">نحوه خرید:</dt>
                    <dd className="font-bold text-[#F2F6F8] text-left">
                      {effectiveServiceMode === 'new-only'
                        ? 'خرید باتری جدید'
                        : 'خرید جدید + تحویل باتری فرسوده'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-2 pt-2 border-t border-[#202D3A]">
                    <dt className="text-[#8294A6] shrink-0">وضعیت قیمت باتری جدید:</dt>
                    <dd className="font-bold text-[#D4AF37] text-left">
                      {invoiceSummary.newBatteryPriceStatus}
                    </dd>
                  </div>
                  {effectiveServiceMode === 'trade-in-with-new' && (
                    <>
                      <div className="flex items-start justify-between gap-2 pt-2 border-t border-[#202D3A]">
                        <dt className="text-[#8294A6] shrink-0">برند باتری فرسوده:</dt>
                        <dd className="font-bold text-[#F2F6F8] text-left">
                          {invoiceSummary.usedBrandSummaryFa}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#8294A6]">ظرفیت باتری فرسوده:</dt>
                        <dd className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
                          {invoiceSummary.usedCapacitySummaryFa}
                        </dd>
                      </div>
                    </>
                  )}
                  <div className="flex flex-col gap-1 pt-2 border-t border-[#202D3A]">
                    <dt className="text-[#8294A6]">ارزش باتری فرسوده:</dt>
                    <dd
                      data-testid={`tradein-quote-status-${mode}`}
                      className="font-bold text-[#00D2F8]"
                    >
                      {invoiceSummary.tradeInCreditStatus}
                    </dd>
                  </div>
                  <div className="pt-2 border-t border-[#202D3A] flex flex-col gap-1">
                    <dt className="text-[#8294A6]">مبلغ قابل پرداخت نهایی:</dt>
                    <dd className="font-bold text-[#F2F6F8]">
                      {invoiceSummary.finalPayableStatus}
                    </dd>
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

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  UNAVAILABLE_LABEL,
  USED_BATTERY_PURCHASE_POLICY,
  getBrandCodeSummary,
  type BatteryProduct,
} from '../data/catalog';
import {
  buildTradeInInvoiceSummary,
  getTotalCartUnits,
  validateIranianMobile,
  type CartItem,
  type TradeInDraft,
} from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { TradeInPanel } from '../components/TradeInPanel';
import { Breadcrumb, EmptyState, StepProgress } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface CartPageProps {
  cart: CartItem[];
  tradeIn: TradeInDraft;
  onChangeTradeIn: (next: TradeInDraft) => void;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (page: AppRoute, productId?: string) => void;
}

const CART_STEPS = [
  { id: 'items', label: 'اقلام انتخابی', description: 'سبد درخواست' },
  { id: 'tradein', label: 'تعویض داغی', description: 'اختیاری با کارشناسی' },
  { id: 'delivery', label: 'اطلاعات تحویل', description: 'مشخصات و نشانی' },
  { id: 'review', label: 'بازبینی پیش‌نمایش', description: 'بدون پرداخت آنلاین' },
];

export const CartPage: React.FC<CartPageProps> = ({
  cart,
  tradeIn,
  onChangeTradeIn,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'dispatch' | 'pickup'>('dispatch');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [orderPreviewSubmitted, setOrderPreviewSubmitted] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const detailedItems = cart
    .map((ci) => {
      const product = CATALOG_PRODUCTS.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter(
      (x): x is { productId: string; quantity: number; product: BatteryProduct } => x !== null,
    );

  const totalUnits = getTotalCartUnits(cart);
  const invoiceSummary = buildTradeInInvoiceSummary(
    tradeIn,
    USED_BATTERY_PURCHASE_POLICY,
    BRAND_REGISTRY,
  );

  const currentStepIndex = useMemo(() => {
    if (orderPreviewSubmitted) return 3;
    if (customerName.trim() || mobile.trim() || city.trim() || address.trim()) return 2;
    if (tradeIn.enabled) return 1;
    return 0;
  }, [address, city, customerName, mobile, orderPreviewSubmitted, tradeIn.enabled]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('لطفاً نام و نام خانوادگی خریدار را وارد نمایید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setFormError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد نمایید.');
      return;
    }
    if (!city.trim() || !address.trim()) {
      setFormError('لطفاً شهر و نشانی تحویل یا نصب را تکمیل نمایید.');
      return;
    }
    setFormError('');
    setOrderPreviewSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Breadcrumb
            items={[
              { label: 'خانه', onClick: () => onNavigate('home') },
              { label: 'سبد خرید و تعویض باتری فرسوده' },
            ]}
          />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
            سبد خرید و پیش‌نمایش سفارش
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="min-h-[40px] px-4 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-2"
        >
          <span>ادامه مشاهده محصولات</span>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Prototype Warning Banner */}
      <div className="p-4 rounded-lg bg-[#001325] border border-[#D4AF37]/45 flex items-start gap-3 text-xs text-[#C4C6CD]">
        <AlertCircle className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-[#F2F6F8]">تذکر نسخه فرانت‌اند:</strong> این سبد خرید صرفاً جهت
          پیش‌نمایش انتخاب محصولات و بررسی اطلاعات سفارش در فرانت‌اند است. قیمت باتری جدید، مبلغ
          ارزیابی باتری فرسوده و موجودی انبار نیازمند بررسی و استعلام کارشناسی است.
        </p>
      </div>

      {detailedItems.length === 0 ? (
        <EmptyState
          testId="empty-cart-state"
          icon={ShoppingBag}
          title="سبد خرید شما در حال حاضر خالی است"
          description="برای افزودن باتری‌های خودرویی یا سنگین به سبد درخواست (با امکان پیوست طرح تعویض باتری فرسوده)، به کاتالوگ محصولات یا انتخابگر هوشمند مراجعه کنید."
          actionLabel={`مشاهده کاتالوگ ${getBrandCodeSummary(BRAND_REGISTRY)}`}
          onAction={() => onNavigate('catalog')}
          secondaryActionLabel="انتخابگر هوشمند خودرو"
          onSecondaryAction={() => onNavigate('selector')}
        />
      ) : (
        <>
          <StepProgress steps={CART_STEPS} currentIndex={currentStepIndex} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items + Trade-In Option + Customer Form (Cols 1-8) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Items List */}
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {detailedItems.map(({ product, quantity }) => (
                    <motion.div
                      key={product.id}
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 18 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                      }
                      data-testid={`cart-item-${product.id}`}
                      className="ata-card rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-spec text-[#00D2F8]" dir="ltr">
                          {product.brand} · {product.modelCode} ·{' '}
                          {typeof product.capacityAh === 'number'
                            ? `${product.capacityAh} Ah`
                            : UNAVAILABLE_LABEL}
                          {product.construction ? ` · ${product.construction}` : ''}
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('product', product.id)}
                          className="text-base font-bold text-[#F2F6F8] hover:text-[#00D2F8] text-right"
                        >
                          {product.nameFa}
                        </button>
                        <div className="text-xs text-[#8294A6]">
                          قیمت واحد: <span className="text-[#D4AF37]">{product.priceStatus}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <div className="flex items-center rounded-md bg-[#07111D] border border-[#202D3A]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, quantity - 1)}
                            aria-label={`کاهش تعداد ${product.shortTitleFa}`}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#C4C6CD] hover:text-[#00D2F8] ata-btn-press"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <motion.span
                            key={quantity}
                            initial={prefersReducedMotion ? false : { scale: 1.2 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: MOTION_DURATIONS.micro }}
                            data-testid={`cart-qty-${product.id}`}
                            className="px-3 font-spec text-xs font-bold text-[#F2F6F8] tabular-nums"
                          >
                            {quantity}
                          </motion.span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, quantity + 1)}
                            aria-label={`افزودن تعداد ${product.shortTitleFa}`}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#C4C6CD] hover:text-[#00D2F8] ata-btn-press"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`حذف ${product.shortTitleFa} از سبد`}
                          className="min-h-[38px] min-w-[38px] rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#ffb4ab] text-[#8294A6] hover:text-[#ffb4ab] flex items-center justify-center ata-btn-press"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Integrated Old Battery Trade-In Option inside Cart */}
              <TradeInPanel mode="cart" tradeIn={tradeIn} onChangeTradeIn={onChangeTradeIn} />

              {/* Checkout / Customer & Delivery Form */}
              <form onSubmit={handleCheckoutSubmit} className="ata-card rounded-xl p-6 space-y-5">
                <h2 className="text-lg font-bold text-[#F2F6F8]">
                  اطلاعات مشتری و تحویل (پیش‌نمایش ثبت سفارش)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cart-customer-name" className="block text-xs text-[#C4C6CD] mb-1.5">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      id="cart-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="نام کامل خریدار"
                      className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cart-customer-phone" className="block text-xs text-[#C4C6CD] mb-1.5">
                      شماره موبایل *
                    </label>
                    <input
                      id="cart-customer-phone"
                      type="tel"
                      dir="ltr"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="09123456789"
                      className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cart-city" className="block text-xs text-[#C4C6CD] mb-1.5">
                      شهر / استان *
                    </label>
                    <input
                      id="cart-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="مثال: تبریز"
                      className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-xs text-[#C4C6CD] mb-1.5">روش دریافت پیشنهادی</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('dispatch')}
                        className={`h-11 rounded-md border text-xs font-semibold transition-colors ${
                          deliveryMethod === 'dispatch'
                            ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                            : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD]'
                        }`}
                      >
                        هماهنگی ارسال
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('pickup')}
                        className={`h-11 rounded-md border text-xs font-semibold transition-colors ${
                          deliveryMethod === 'pickup'
                            ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                            : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD]'
                        }`}
                      >
                        تحویل حضوری / نمایندگی
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="cart-address" className="block text-xs text-[#C4C6CD] mb-1.5">
                    نشانی کامل تحویل *
                  </label>
                  <input
                    id="cart-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="خیابان، پلاک، کد پستی (در صورت نیاز)"
                    className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cart-notes" className="block text-xs text-[#C4C6CD] mb-1.5">
                    توضیحات تکمیلی (اختیاری)
                  </label>
                  <textarea
                    id="cart-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مدل خودرو، زمان مناسب تماس یا توضیحات ارسال..."
                    className="w-full bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md p-3 text-xs text-[#F2F6F8] focus:outline-none"
                  />
                </div>

                {/* Explicit Payment Gateway Status Disclosure */}
                <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-[#8294A6]">
                    <Lock className="h-4 w-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <span>درگاه پرداخت آنلاین در نسخه فرانت‌اند غیرفعال است (پس از اعلام قیمت رسمی توسط کارشناس).</span>
                  </div>
                </div>

                <AnimatePresence>
                  {formError && (
                    <motion.p
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: MOTION_DURATIONS.micro }}
                      className="text-xs text-[#ffb4ab]"
                    >
                      {formError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  className="min-h-[44px] w-full px-6 py-3 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-sm font-bold ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
                >
                  بازبینی پیش‌نمایش درخواست سفارش (بدون پرداخت آنلاین)
                </button>
              </form>
            </div>

            {/* Order Summary Sidebar (Cols 9-12) */}
            <aside className="lg:col-span-4 space-y-4 sticky top-28">
              <div className="ata-card rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-[#F2F6F8] border-b border-[#202D3A] pb-3">
                  خلاصه سبد خرید و وضعیت فاکتور
                </h2>
                <dl className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#8294A6]">تعداد کل اقلام:</dt>
                    <dd className="font-spec font-bold text-[#F2F6F8] tabular-nums">{totalUnits}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8294A6]">تعداد مدل‌های انتخابی:</dt>
                    <dd className="font-spec font-bold text-[#F2F6F8] tabular-nums">
                      {detailedItems.length}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#202D3A]">
                    <dt className="text-[#8294A6]">قیمت باتری جدید:</dt>
                    <dd className="font-bold text-[#D4AF37]">{invoiceSummary.newBatteryPriceStatus}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8294A6]">اعتبار باتری فرسوده:</dt>
                    <dd
                      data-testid="cart-tradein-credit-status"
                      className={`font-bold ${
                        invoiceSummary.tradeInAttached ? 'text-[#00D2F8]' : 'text-[#8294A6]'
                      }`}
                    >
                      {invoiceSummary.tradeInCreditStatus}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 pt-2 border-t border-[#202D3A]">
                    <dt className="text-[#8294A6]">مبلغ قابل پرداخت نهایی:</dt>
                    <dd className="font-bold text-[#F2F6F8]">{invoiceSummary.finalPayableStatus}</dd>
                  </div>
                </dl>

                {invoiceSummary.tradeInAttached && (
                  <p className="p-2.5 rounded bg-[#07111D] border border-[#D4AF37]/30 text-[11px] text-[#C4C6CD] leading-relaxed">
                    {invoiceSummary.expertPolicyNote}
                  </p>
                )}

                <button
                  type="button"
                  onClick={onClearCart}
                  className="w-full min-h-[38px] px-4 py-2 rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#ffb4ab] text-xs text-[#8294A6] hover:text-[#ffb4ab] transition-colors"
                >
                  خالی کردن سبد خرید
                </button>
              </div>

              <AnimatePresence>
                {orderPreviewSubmitted && (
                  <motion.div
                    data-testid="cart-order-review"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="ata-card rounded-xl p-6 space-y-3 border-[#00D2F8]"
                  >
                    <h3 className="text-sm font-bold text-[#00D2F8]">
                      پیش‌نمایش مرور سفارش (نسخه آزمایشی فرانت‌اند)
                    </h3>
                    <p className="text-xs text-[#C4C6CD] leading-relaxed">
                      این پیش‌نمایش فقط در مرورگر شما تولید شده است. سفارش و پرداختی ثبت نهایی نشده و
                      اطلاعات به سرور ارسال نگردیده است.
                    </p>
                    <div className="text-xs text-[#F2F6F8] space-y-1.5 pt-2 border-t border-[#202D3A]">
                      <div>خریدار: {customerName}</div>
                      <div className="font-spec" dir="ltr">
                        {mobile}
                      </div>
                      <div>
                        مقصد: {city} — {address}
                      </div>
                      <div>روش: {deliveryMethod === 'dispatch' ? 'هماهنگی ارسال' : 'تحویل حضوری'}</div>
                      <div>
                        طرح خرید/تعویض باتری فرسوده:{' '}
                        <span className="text-[#D4AF37] font-semibold">
                          {tradeIn.enabled
                            ? `${
                                tradeIn.serviceMode === 'sell-used-only'
                                  ? 'فروش مستقل داغی'
                                  : 'تعویض با باتری جدید'
                              } (برند فرسوده: ${invoiceSummary.usedBrandSummaryFa} · رده: ${
                                tradeIn.oldCategory === 'automotive'
                                  ? 'سواری'
                                  : tradeIn.oldCategory === 'heavy-duty'
                                    ? 'سنگین'
                                    : tradeIn.oldCategory === 'motorcycle'
                                      ? 'موتورسیکلت'
                                      : 'نامشخص'
                              } · ظرفیت: ${invoiceSummary.usedCapacitySummaryFa})`
                            : 'بدون باتری فرسوده'}
                        </span>
                      </div>
                      <div className="pt-1 text-[#00D2F8]">
                        مبلغ قابل پرداخت: {invoiceSummary.finalPayableStatus}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

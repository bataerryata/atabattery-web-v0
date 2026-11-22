import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  PackageSearch,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UserCircle2,
} from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  OFFICIAL_CONTACT,
  USED_BATTERY_PURCHASE_POLICY,
} from '../data/catalog';
import {
  buildTradeInInvoiceSummary,
  type CartItem,
  type TradeInDraft,
} from '../utils/catalogLogic';
import { Drawer } from './ui/Drawer';
import type { AppRoute } from './Navbar';

interface AccountDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  tradeIn: TradeInDraft;
  onNavigate: (page: AppRoute, productId?: string) => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  open,
  onClose,
  cart,
  tradeIn,
  onNavigate,
}) => {
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
  const tradeInTarget = CATALOG_PRODUCTS.find((p) => p.id === tradeIn.targetProductId);
  const tradeInSummary = buildTradeInInvoiceSummary(
    tradeIn,
    USED_BATTERY_PURCHASE_POLICY,
    BRAND_REGISTRY,
  );

  const goTo = (page: AppRoute) => {
    onClose();
    onNavigate(page);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      title="پیش‌نمایش پروفایل و پیش‌نویس‌های محلی"
      subtitle="ذخیره‌سازی موقت در مرورگر شما (نیازمند اتصال بک‌اند برای ورود حساب)"
      testId="account-preview-drawer"
    >
      <div className="space-y-5 text-xs">
        {/* Honest Backend Disclosure */}
        <div className="p-4 rounded-xl bg-[#001325] border border-[#D4AF37]/45 space-y-2">
          <div className="flex items-center gap-2 font-bold text-[#D4AF37]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ورود حساب کاربری نیازمند اتصال سرور است</span>
          </div>
          <p className="text-[#C4C6CD] leading-relaxed">
            در نسخه فعلی فرانت‌اند، احراز هویت با پیامک یا رمز عبور و تاریخچه سفارش‌های سرور فعال
            نشده است. اقلام سبد خرید و پیش‌نویس طرح تعویض باتری فرسوده شما به‌صورت محلی در همین
            مرورگر نگهداری می‌شوند.
          </p>
        </div>

        {/* Guest Profile Card */}
        <div className="ata-card rounded-xl p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#0D1B2A] border border-[#202D3A] flex items-center justify-center shrink-0">
            <UserCircle2 className="h-6 w-6 text-[#00D2F8]" aria-hidden="true" />
          </div>
          <div>
            <div className="font-bold text-[#F2F6F8] text-sm">کاربر مهمان آتا باتری</div>
            <div className="text-[11px] text-[#8294A6]">
              نشست محلی مرورگر · {OFFICIAL_CONTACT.parentCompanyFa}
            </div>
          </div>
        </div>

        {/* Local Cart Draft Summary */}
        <div className="ata-card rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#F2F6F8] flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>سبد خرید ذخیره شده</span>
            </span>
            <span className="font-spec font-bold text-[#00D2F8]" dir="ltr">
              {totalUnits} units
            </span>
          </div>

          {cart.length === 0 ? (
            <p className="text-[#8294A6]">هنوز محصولی در سبد خرید شما ذخیره نشده است.</p>
          ) : (
            <ul className="space-y-1.5 text-[#C4C6CD]">
              {cart.map((ci) => {
                const product = CATALOG_PRODUCTS.find((p) => p.id === ci.productId);
                return (
                  <li key={ci.productId} className="flex items-center justify-between gap-2">
                    <span className="truncate">{product?.shortTitleFa ?? ci.productId}</span>
                    <span className="font-spec text-[#F2F6F8] shrink-0" dir="ltr">
                      ×{ci.quantity}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <button
            type="button"
            onClick={() => goTo('cart')}
            className="w-full min-h-[38px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] font-semibold flex items-center justify-between transition-colors"
          >
            <span>مدیریت سبد و پیش‌نمایش سفارش</span>
            <ArrowLeft className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
          </button>
        </div>

        {/* Local Trade-In Draft Summary */}
        <div className="ata-card rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#F2F6F8] flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>پیش‌نویس طرح تعویض داغی</span>
            </span>
            <span className={tradeIn.enabled ? 'text-[#00D2F8] font-bold' : 'text-[#8294A6]'}>
              {tradeIn.enabled ? 'فعال' : 'غیرفعال'}
            </span>
          </div>
          <p className="text-[#C4C6CD] leading-relaxed">
            {tradeIn.enabled
              ? `باتری فرسوده: ${tradeInSummary.usedBrandSummaryFa} (${tradeInSummary.usedCapacitySummaryFa})${
                  tradeIn.serviceMode === 'trade-in-with-new' && tradeInTarget
                    ? ` · جایگزین: ${tradeIn.targetBrand} (${tradeInTarget.modelCode})`
                    : tradeIn.serviceMode === 'sell-used-only'
                      ? ' · فروش مستقل داغی'
                      : ''
                } · ${tradeInSummary.tradeInCreditStatus}`
              : 'می‌توانید باتری فرسوده خود را با هر برندی برای فروش مستقل یا تعویض با باتری جدید ثبت کنید.'}
          </p>
        </div>

        {/* Quick Customer Services */}
        <div className="space-y-2 pt-2 border-t border-[#202D3A]">
          <span className="block text-[11px] font-semibold text-[#8294A6]">خدمات مرتبط</span>
          <button
            type="button"
            onClick={() => goTo('orders')}
            className="w-full min-h-[40px] px-3.5 py-2 rounded-md bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <PackageSearch className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>پیگیری سفارش (رابط فرانت‌اند)</span>
            </span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => goTo('warranty')}
            className="w-full min-h-[40px] px-3.5 py-2 rounded-md bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>گارانتی و استعلام سریال</span>
            </span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Drawer>
  );
};

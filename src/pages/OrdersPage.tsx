import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, PackageSearch, PhoneCall } from 'lucide-react';
import { OFFICIAL_CONTACT } from '../data/catalog';
import { validateIranianMobile, validateTrackingCode } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { Breadcrumb, StepProgress } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface OrdersPageProps {
  onNavigate: (page: AppRoute) => void;
}

const ORDER_STAGES = [
  { id: 'submitted', label: 'ثبت درخواست', description: 'در انتظار تایید کارشناس' },
  { id: 'pricing', label: 'اعلام قیمت و موجودی', description: 'استعلام واحد فروش' },
  { id: 'tradein', label: 'کارشناسی داغی (اختیاری)', description: 'ارزیابی باتری فرسوده' },
  { id: 'dispatch', label: 'ارسال / تحویل', description: 'تکمیل و تحویل سفارش' },
];

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate }) => {
  const [trackingCode, setTrackingCode] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [previewChecked, setPreviewChecked] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateTrackingCode(trackingCode)) {
      setError('لطفاً کد پیگیری معتبر (حداقل ۵ کاراکتر حروف و عدد مانند ATA-14051) وارد کنید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    setError('');
    setPreviewChecked(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'پیگیری وضعیت سفارش' },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          پیگیری وضعیت سفارش و درخواست‌های استعلام
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          مشاهده مراحل پردازش سفارش در آتا باتری ({OFFICIAL_CONTACT.parentCompanyFa}). دریافت وضعیت
          لحظه‌ای هر کد پیگیری پس از اتصال به وب‌سرویس سرور فعال می‌شود.
        </p>
      </div>

      {/* Order Stages Overview */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-[#F2F6F8]">مراحل استاندارد بررسی و تحویل سفارش</h2>
        <StepProgress steps={ORDER_STAGES} currentIndex={0} />
      </div>

      {/* Lookup Form + Honest Backend Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 ata-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
            <PackageSearch className="h-4 w-4" aria-hidden="true" />
            <span>استعلام وضعیت کد پیگیری سفارش</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="order-tracking-code" className="block text-xs text-[#C4C6CD] mb-1.5">
                  کد پیگیری سفارش / استعلام *
                </label>
                <input
                  id="order-tracking-code"
                  type="text"
                  dir="ltr"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  placeholder="ATA-1405-1024"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="order-tracking-mobile" className="block text-xs text-[#C4C6CD] mb-1.5">
                  شماره موبایل ثبت‌شده *
                </label>
                <input
                  id="order-tracking-mobile"
                  type="tel"
                  dir="ltr"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="09123456789"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {error && (
                <motion.p
                  key="orders-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }}
                  className="text-xs text-[#ffb4ab]"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="ata-btn-press min-h-[44px] px-6 py-2.5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
            >
              بررسی فرمت و پیش‌نمایش پیگیری سفارش
            </button>
          </form>

          <AnimatePresence>
            {previewChecked && (
              <motion.div
                key="orders-preview"
                data-testid="order-tracking-backend-notice"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }}
                className="p-4 rounded-lg bg-[#07111D] border border-[#D4AF37]/50 space-y-2 text-xs"
              >
                <div className="flex items-center gap-2 font-bold text-[#D4AF37]">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>پیگیری برخط سفارش نیازمند اتصال به سامانه سرور است</span>
                </div>
                <p className="text-[#C4C6CD] leading-relaxed">
                  کد{' '}
                  <span className="font-spec text-[#F2F6F8]" dir="ltr">
                    {trackingCode}
                  </span>{' '}
                  و موبایل{' '}
                  <span className="font-spec text-[#F2F6F8]" dir="ltr">
                    {mobile}
                  </span>{' '}
                  از نظر فرمت معتبر است، اما هیچ دیتابیس سفارش جعلی در فرانت‌اند شبیه‌سازی نشده است.
                  برای پیگیری واقعی سفارش با واحد فروش تماس بگیرید.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-5 ata-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#F2F6F8] flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
            <span>پیگیری مستقیم تلفنی سفارش</span>
          </h2>
          <p className="text-xs text-[#C4C6CD] leading-relaxed">
            تا زمان راه‌اندازی وب‌سرویس پیگیری آنلاین، مشتریان و همکاران تجاری می‌توانند وضعیت ارسال
            یا فاکتور خود را مستقیماً از طریق شماره‌های رسمی استعلام نمایند:
          </p>
          <div className="space-y-1.5 font-spec text-sm font-bold text-[#00D2F8]" dir="ltr">
            {OFFICIAL_CONTACT.salesPhones.map((p) => (
              <a key={p} href={`tel:${p}`} className="block hover:underline">
                {p}
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-[#202D3A] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8]"
            >
              مشاهده سبد فعلی من
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8]"
            >
              فرم تماس با پشتیبانی
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

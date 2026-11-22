import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Info, ShieldCheck } from 'lucide-react';
import {
  BRAND_REGISTRY,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  getBrandNamesSummaryFa,
} from '../data/catalog';
import { validateIranianMobile, validateSerialCode } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { Accordion, Breadcrumb } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface WarrantyPageProps {
  onNavigate: (page: AppRoute) => void;
}

const INQUIRY_BRANDS_SUMMARY = getBrandNamesSummaryFa(
  BRAND_REGISTRY.filter((b) => b.publicationStatus !== 'published'),
);

const WARRANTY_FAQS = [
  {
    q: `مدت گارانتی محصولات ${getBrandNamesSummaryFa(BRAND_REGISTRY)} چگونه است؟`,
    a: `در کاتالوگ رسمی خودروهای سواری زیما (ZIMA)، «۱۴ ماه ضمانت واقعی تعویض» ذکر شده است. مدت ضمانت سری سنگین زیما (۱۵۰ و ۲۰۰ آمپر)، شرایط تفصیلی قرارداد و ضوابط گارانتی برندهای استعلامی (${INQUIRY_BRANDS_SUMMARY || 'سایر برندها'}) نیازمند استعلام است.`,
  },
  {
    q: 'آیا استعلام آنلاین شماره سریال در این مرحله فعال است؟',
    a: 'این بخش در حال حاضر یک رابط کاربری فرانت‌اند است و تا زمان اتصال به سامانه مرکزی شرکت قلب صنعت جهان (آتا باتری)، بررسی برخط شماره سریال عملیاتی نیست.',
  },
  {
    q: 'برای ثبت یا پیگیری گارانتی به چه شماره‌هایی تماس بگیریم؟',
    a: `می‌توانید با دفتر مرکزی (${OFFICIAL_CONTACT.hqPhones.join(' / ')}) یا خطوط فروش (${OFFICIAL_CONTACT.salesPhones.join(' / ')}) تماس بگیرید.`,
  },
];

export const WarrantyPage: React.FC<WarrantyPageProps> = ({ onNavigate }) => {
  const [serial, setSerial] = useState('');
  const [mobile, setMobile] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedState, setSubmittedState] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSerialCode(serial)) {
      setFormError('لطفاً شماره سریال معتبر (حداقل ۶ کاراکتر حروف، عدد یا خط تیره) وارد کنید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setFormError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    setFormError('');
    setSubmittedState(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'گارانتی و خدمات مشتریان' },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          گارانتی و استعلام وضعیت ضمانت آتا باتری ({OFFICIAL_CONTACT.parentCompanyFa})
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          اطلاعات گارانتی محصولات برندهای {getBrandNamesSummaryFa(BRAND_REGISTRY)} با تفکیک دقیق
          موارد تاییدشده در کاتالوگ از بخش‌های نیازمند استعلام رسمی.
        </p>
      </div>

      {/* Terms Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ata-card rounded-xl p-6 space-y-3 border-[#D4AF37]/40">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>اطلاعات مندرج در کاتالوگ رسمی (سری سواری زیما)</span>
          </div>
          <h2 className="text-lg font-bold text-[#F2F6F8]">
            ۱۴ ماه ضمانت تعویض (خودروهای سواری ZIMA)
          </h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            بر اساس کاتالوگ رسمی خودروهای سواری زیما، این محصولات با «۱۴ ماه ضمانت واقعی تعویض»
            و استاندارد ملی ایران به شماره{' '}
            <span className="font-spec text-[#F2F6F8]" dir="ltr">
              {OFFICIAL_CONTACT.isiriStandard}
            </span>{' '}
            معرفی شده‌اند.
          </p>
        </div>

        <div className="ata-card rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>باتری‌های سنگین و برندهای نیازمند استعلام ({INQUIRY_BRANDS_SUMMARY || 'ASA'})</span>
          </div>
          <h2 className="text-lg font-bold text-[#F2F6F8]">وضعیت ضوابط تفصیلی: {UNAVAILABLE_LABEL}</h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            مدت گارانتی باتری‌های سنگین زیما (۱۵۰ و ۲۰۰ آمپرساعت)، شرایط گارانتی برندهای فاقد
            دیتاشیت منتشرشده ({INQUIRY_BRANDS_SUMMARY || 'ASA'}) و متن کامل آیین‌نامه شرایط ابطال
            ضمانت در داده‌های فعلی موجود نیست و{' '}
            <strong className="text-[#D4AF37]">{UNAVAILABLE_LABEL}</strong> است.
          </p>
        </div>
      </div>

      {/* Warranty Inquiry Form */}
      <div className="ata-card rounded-xl p-6 sm:p-8 max-w-3xl space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-[#F2F6F8]">فرم استعلام شماره سریال گارانتی</h2>
          <p className="text-xs text-[#8294A6]">
            توجه: تا زمان اتصال بک‌اند، این فرم صرفاً اعتبارسنجی ورودی‌ها و پیش‌نمایش درخواست را
            انجام می‌دهد.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="warranty-serial" className="block text-xs text-[#C4C6CD] mb-1.5">
                شماره سریال باتری *
              </label>
              <input
                id="warranty-serial"
                type="text"
                dir="ltr"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                placeholder="ZIMA-1405-0012"
                className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="warranty-mobile" className="block text-xs text-[#C4C6CD] mb-1.5">
                شماره موبایل *
              </label>
              <input
                id="warranty-mobile"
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
            {formError && (
              <motion.p
                key="warranty-error"
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }}
                className="text-xs text-[#ffb4ab]"
              >
                {formError}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="ata-btn-press min-h-[44px] px-6 py-2.5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
          >
            بررسی فرمت و پیش‌نمایش استعلام
          </button>
        </form>

        <AnimatePresence>
          {submittedState && (
            <motion.div
              key="warranty-preview"
              data-testid="warranty-prototype-notice"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }}
              className="p-4 rounded-lg bg-[#07111D] border border-[#D4AF37]/50 space-y-2 text-xs"
            >
              <div className="flex items-center gap-2 font-bold text-[#D4AF37]">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>استعلام برخط شماره سریال نیازمند اتصال به بک‌اند است</span>
              </div>
              <p className="text-[#C4C6CD] leading-relaxed">
                اطلاعات شما (سریال{' '}
                <span className="font-spec text-[#F2F6F8]" dir="ltr">
                  {serial}
                </span>{' '}
                و شماره{' '}
                <span className="font-spec text-[#F2F6F8]" dir="ltr">
                  {mobile}
                </span>
                ) معتبر است، اما در این نسخه فرانت‌اند امکان تایید اصالت واقعی سریال وجود ندارد. برای
                استعلام قطعی با پشتیبانی تماس بگیرید.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Expandable FAQ */}
      <div className="ata-card rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#F2F6F8]">پرسش‌های متداول گارانتی</h2>
        <Accordion
          defaultOpenIndex={0}
          items={WARRANTY_FAQS.map((item, idx) => ({
            id: `warranty-faq-${idx}`,
            title: item.q,
            content: item.a,
          }))}
        />
      </div>
    </div>
  );
};

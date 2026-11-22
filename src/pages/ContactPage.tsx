import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowLeft, Globe, MapPin, Phone } from 'lucide-react';
import {
  BRAND_REGISTRY,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  getBrandCodeSummary,
} from '../data/catalog';
import { validateEmailOptional, validateIranianMobile } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import type { AppRoute } from '../components/Navbar';

interface ContactPageProps {
  initialSubject?: string;
  onNavigate: (page: AppRoute) => void;
}

const BRAND_CODES_SLASH = getBrandCodeSummary(BRAND_REGISTRY, ' / ');
const BRAND_CODES_FA = getBrandCodeSummary(BRAND_REGISTRY);

const DEPARTMENTS = [
  `واحد فروش و استعلام قیمت (${BRAND_CODES_SLASH})`,
  'مشاوره فنی و انتخاب باتری',
  'ارزیابی و خرید/تعویض باتری فرسوده (تمام برندها)',
  'پشتیبانی و گارانتی',
  'همکاری تجاری و اخذ عاملیت',
  'ناوگان و خرید سازمانی',
];

export const ContactPage: React.FC<ContactPageProps> = ({ initialSubject = '', onNavigate }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [message, setMessage] = useState(initialSubject);
  const [error, setError] = useState('');
  const [previewSent, setPreviewSent] = useState(false);

  useEffect(() => {
    if (initialSubject) {
      setMessage(initialSubject);
    }
  }, [initialSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    if (!validateEmailOptional(email)) {
      setError('فرمت ایمیل واردشده معتبر نیست.');
      return;
    }
    if (!message.trim()) {
      setError('لطفاً متن پیام یا شرح استعلام خود را بنویسید.');
      return;
    }
    setError('');
    setPreviewSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <div className="text-xs text-[#8294A6] flex items-center gap-2">
          <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#00D2F8]">
            خانه
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#00D2F8]">تماس با ما</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          تماس با {OFFICIAL_CONTACT.parentCompanyFa} — آتا باتری (ATA Battery)
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          راه‌های ارتباط رسمی مندرج در کاتالوگ برای استعلام قیمت مدل‌های {BRAND_CODES_FA}، ارزیابی
          و خرید باتری فرسوده تمام برندها، مشاوره فنی و همکاری‌های تجاری.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="ata-card rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F2F6F8]">اطلاعات تماس رسمی</h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[#8294A6] block mb-1">خطوط فروش و شبکه‌های اجتماعی:</span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-spec text-sm font-bold text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.salesPhones.map((p) => (
                      <a key={p} href={`tel:${p}`} className="hover:text-[#00D2F8]">
                        {p}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[#8294A6] block mb-1">تلفن دفتر مرکزی:</span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-spec text-sm font-bold text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.hqPhones.map((p) => (
                      <a key={p} href={`tel:${p.replace(/-/g, '')}`} className="hover:text-[#00D2F8]">
                        {p}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] flex items-start gap-3">
                <Globe className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-[#8294A6] block mb-1">وب‌سایت رسمی:</span>
                  <div className="flex flex-wrap gap-x-4 font-spec text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.websites.map((w) => (
                      <a
                        key={w}
                        href={`https://${w}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#00D2F8] hover:underline underline-offset-4 transition-colors"
                      >
                        {w}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span className="text-[#8294A6] block">نشانی ثبت‌شده در کاتالوگ:</span>
                  <p className="text-[#F2F6F8] leading-relaxed">{OFFICIAL_CONTACT.addressFa}</p>
                  <p className="text-[11px] text-[#8294A6]">
                    موقعیت دقیق نقشه (GPS): <span className="text-[#D4AF37]">{UNAVAILABLE_LABEL}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="ata-card rounded-xl p-6 space-y-3 border-[#D4AF37]/40">
            <h2 className="text-sm font-bold text-[#F2F6F8]">امور نمایندگان و خرید عمده</h2>
            <p className="text-xs text-[#C4C6CD] leading-relaxed">
              برای درخواست اخذ عاملیت فروش برندهای {BRAND_CODES_FA}، تامین عمده یا همکاری ناوگان‌های
              سازمانی به بخش اختصاصی همکاری تجاری مراجعه نمایید.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('partnership')}
                className="min-h-[40px] px-4 py-2 rounded-md bg-[#D4AF37] text-[#001325] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>درخواست عاملیت فروش</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('partnership')}
                className="min-h-[40px] px-4 py-2 rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-xs font-semibold"
              >
                استعلام همکاری عمده
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 ata-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#F2F6F8]">فرم ثبت پیام و استعلام</h2>
            <p className="text-xs text-[#8294A6]">
              این فرم در نسخه فرانت‌اند پیش‌نمایش پیام را آماده می‌کند و هنوز به سرور شرکت متصل نیست.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs text-[#C4C6CD] mb-1.5">
                  نام و نام خانوادگی *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="نام کامل خود را وارد کنید"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs text-[#C4C6CD] mb-1.5">
                  شماره موبایل *
                </label>
                <input
                  id="contact-phone"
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
                <label htmlFor="contact-department" className="block text-xs text-[#C4C6CD] mb-1.5">
                  دپارتمان مربوطه
                </label>
                <select
                  id="contact-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                >
                  {DEPARTMENTS.map((dep) => (
                    <option key={dep} value={dep}>
                      {dep}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs text-[#C4C6CD] mb-1.5">
                  ایمیل (اختیاری)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs text-[#C4C6CD] mb-1.5">
                شرح پیام یا مشخصات مدل درخواستی *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="پیام، شماره مدل (مانند SMF56010 یا استعلام محصولات ASA) یا سوال خود را بنویسید..."
                className="w-full bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md p-3 text-xs text-[#F2F6F8] focus:outline-none"
              />
            </div>

            <AnimatePresence initial={false}>
              {error && (
                <motion.p
                  key="contact-error"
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
              className="ata-btn-press min-h-[44px] px-6 py-3 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
            >
              تایید و پیش‌نمایش پیام
            </button>
          </form>

          <AnimatePresence>
            {previewSent && (
              <motion.div
                key="contact-preview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }}
                className="p-4 rounded-lg bg-[#07111D] border border-[#00D2F8]/50 space-y-2 text-xs"
              >
                <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>پیش‌نمایش فرم تماس (نسخه آزمایشی فرانت‌اند)</span>
                </div>
                <p className="text-[#C4C6CD] leading-relaxed">
                  این پیام هنوز به سرور شرکت ارسال نشده است. جهت ارتباط فوری می‌توانید با شماره‌های{' '}
                  <span className="font-spec text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.salesPhones[0]}
                  </span>{' '}
                  یا{' '}
                  <span className="font-spec text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.hqPhones[0]}
                  </span>{' '}
                  تماس بگیرید.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

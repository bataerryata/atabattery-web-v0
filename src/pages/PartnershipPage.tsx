import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Building,
  FileUp,
  Handshake,
  Store,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import {
  BRAND_REGISTRY,
  OFFICIAL_CONTACT,
  getBrandCodeSummary,
  getBrandNamesSummaryFa,
} from '../data/catalog';
import { validateAttachmentFile, validateIranianMobile } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { Breadcrumb } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface PartnershipPageProps {
  onNavigate: (page: AppRoute) => void;
}

type PartnershipTrack =
  | 'dealership'
  | 'wholesale'
  | 'retail'
  | 'fleet'
  | 'distribution';

const BRAND_CODES = getBrandCodeSummary(BRAND_REGISTRY);
const BRAND_NAMES_FA = getBrandNamesSummaryFa(BRAND_REGISTRY);

const TRACKS: {
  id: PartnershipTrack;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'dealership',
    title: `نمایندگی و عاملیت رسمی ${BRAND_CODES}`,
    desc: `اخذ عاملیت فروش برندهای ${BRAND_NAMES_FA} در مراکز استان‌ها و شهرستان‌ها.`,
    icon: Building,
  },
  {
    id: 'wholesale',
    title: 'خرید عمده',
    desc: 'تامین تیراژ بالا برای بنکداران و تامین‌کنندگان قطعات یدکی و باتری خودرو.',
    icon: Handshake,
  },
  {
    id: 'retail',
    title: 'همکاری خرده‌فروشی',
    desc: 'همکاری با اتوسرویس‌ها و فروشگاه‌های تخصصی فروش و نصب باتری خودرو.',
    icon: Store,
  },
  {
    id: 'fleet',
    title: 'ناوگان و مشتریان سازمانی',
    desc: 'تامین باتری برای شرکت‌های حمل‌ونقل، سازمان‌ها و ناوگان‌های سبک و سنگین.',
    icon: Truck,
  },
  {
    id: 'distribution',
    title: 'شراکت در توزیع منطقه‌ای',
    desc: 'همکاری لجستیکی و شبکه پخش استانی در زنجیره توزیع آتا باتری.',
    icon: Users,
  },
];

export const PartnershipPage: React.FC<PartnershipPageProps> = ({ onNavigate }) => {
  const [selectedTrack, setSelectedTrack] = useState<PartnershipTrack>('dealership');
  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [volume, setVolume] = useState('');
  const [notes, setNotes] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentError, setAttachmentError] = useState('');
  const [error, setError] = useState('');
  const [previewReady, setPreviewReady] = useState(false);

  const activeTrack = TRACKS.find((t) => t.id === selectedTrack) ?? TRACKS[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAttachmentFile(file, 'document');
    if (!check.valid) {
      setAttachmentError(check.errorFa ?? 'فایل انتخاب‌شده معتبر نیست.');
      return;
    }
    setAttachmentError('');
    setAttachmentName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !contactPerson.trim()) {
      setError('لطفاً نام مجموعه/فروشگاه و نام مسئول هماهنگی را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(mobile)) {
      setError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    if (!city.trim()) {
      setError('لطفاً شهر و استان محل فعالیت را وارد نمایید.');
      return;
    }
    setError('');
    setPreviewReady(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'همکاری تجاری' },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          همکاری تجاری، نمایندگی {BRAND_CODES} و فروش عمده
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          نوع همکاری تجاری مد نظر خود را انتخاب کرده و اطلاعات مجموعه را برای بررسی کارشناسان فروش
          سازمانی آتا باتری ({OFFICIAL_CONTACT.parentCompanyFa}) تکمیل نمایید.
        </p>
      </div>

      {/* Partnership Track Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {TRACKS.map((track) => {
          const Icon = track.icon;
          const isSelected = selectedTrack === track.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedTrack(track.id);
                setPreviewReady(false);
              }}
              className={`p-4 rounded-xl border text-right flex flex-col justify-between gap-3 transition-colors ${
                isSelected
                  ? 'bg-[#001325] border-[#00D2F8] shadow-[0_0_20px_rgba(0,210,248,0.16)]'
                  : 'bg-[#001325]/60 border-[#202D3A] hover:border-[#8294A6]'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isSelected ? 'text-[#00D2F8]' : 'text-[#8294A6]'}`}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#F2F6F8]">{track.title}</div>
                <p className="text-[11px] text-[#8294A6] leading-relaxed">{track.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* B2B Application Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 ata-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#202D3A] pb-4 space-y-1">
            <span className="text-xs font-semibold text-[#D4AF37]">فرم درخواست همکاری B2B</span>
            <h2 className="text-lg font-bold text-[#F2F6F8]">{activeTrack.title}</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="b2b-business" className="block text-xs text-[#C4C6CD] mb-1.5">
                  نام شرکت / فروشگاه / ناوگان *
                </label>
                <input
                  id="b2b-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="نام واحد تجاری"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="b2b-person" className="block text-xs text-[#C4C6CD] mb-1.5">
                  نام و نام خانوادگی رابط *
                </label>
                <input
                  id="b2b-person"
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="نام کامل"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="b2b-mobile" className="block text-xs text-[#C4C6CD] mb-1.5">
                  شماره موبایل *
                </label>
                <input
                  id="b2b-mobile"
                  type="tel"
                  dir="ltr"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="09123456789"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="b2b-city" className="block text-xs text-[#C4C6CD] mb-1.5">
                  استان و شهر فعالیت *
                </label>
                <input
                  id="b2b-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="مثال: آذربایجان شرقی، تبریز"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="b2b-volume" className="block text-xs text-[#C4C6CD] mb-1.5">
                  برآورد حجم ماهانه (اختیاری)
                </label>
                <input
                  id="b2b-volume"
                  type="text"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  placeholder="مثال: ۵۰ عدد سواری / ۲۰ سنگین"
                  className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="b2b-notes" className="block text-xs text-[#C4C6CD] mb-1.5">
                توضیحات تکمیلی و سبد مورد نیاز
              </label>
              <textarea
                id="b2b-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={`برند مد نظر (${getBrandCodeSummary(BRAND_REGISTRY, ' / ')})، ظرفیت‌های مورد نیاز یا سوالات تجاری...`}
                className="w-full bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md p-3 text-xs text-[#F2F6F8] focus:outline-none"
              />
            </div>

            {/* Client-Side B2B Document Upload Preview */}
            <div className="p-3.5 rounded-lg bg-[#07111D] border border-[#202D3A] space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#C4C6CD] inline-flex items-center gap-1.5 font-semibold">
                  <FileUp className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                  <span>پیوست جواز کسب / معرفی‌نامه (PDF یا تصویر — پیش‌نمایش محلی)</span>
                </span>
                <label
                  htmlFor="b2b-doc-upload"
                  className="cursor-pointer min-h-[32px] px-3 py-1 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#00D2F8] font-semibold inline-flex items-center"
                >
                  انتخاب فایل
                </label>
                <input
                  id="b2b-doc-upload"
                  data-testid="b2b-doc-input"
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>

              {attachmentError && (
                <p role="alert" className="text-[11px] text-[#ffb4ab]">
                  {attachmentError}
                </p>
              )}

              {attachmentName && (
                <div className="flex items-center justify-between gap-2 p-2 rounded bg-[#001325] border border-[#202D3A]">
                  <div className="min-w-0">
                    <div className="font-spec text-[#F2F6F8] truncate" dir="ltr">
                      {attachmentName}
                    </div>
                    <div className="text-[10px] text-[#8294A6]">
                      بارگذاری و نگهداری فایل در سرور نیازمند اتصال بک‌اند است
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachmentName('')}
                    aria-label="حذف مدرک پیوست"
                    className="p-1 text-[#8294A6] hover:text-[#ffb4ab]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence initial={false}>
              {error && (
                <motion.p
                  key="partnership-error"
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
              ثبت پیش‌نمایش درخواست همکاری
            </button>
          </form>

          <AnimatePresence>
            {previewReady && (
              <motion.div
                key="partnership-preview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }}
                className="p-4 rounded-lg bg-[#07111D] border border-[#00D2F8]/50 space-y-2 text-xs"
              >
                <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>پیش‌نمایش درخواست همکاری تجاری آماده شد (نسخه آزمایشی فرانت‌اند)</span>
                </div>
                <p className="text-[#C4C6CD] leading-relaxed">
                  این درخواست هنوز به سرور شرکت ارسال نشده است. خلاصه: <strong>{businessName}</strong>{' '}
                  ({activeTrack.title}) · شهر: {city} · رابط: {contactPerson} (
                  <span className="font-spec" dir="ltr">
                    {mobile}
                  </span>
                  )
                  {attachmentName ? ` · فایل پیوست: ${attachmentName}` : ''}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="ata-card rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F2F6F8]">ارتباط مستقیم واحد فروش و عاملیت</h2>
            <p className="text-xs text-[#C4C6CD] leading-relaxed">
              برای مذاکرات مستقیم عمده‌فروشی، اخذ عاملیت رسمی {BRAND_CODES} و استعلام لیست قیمت
              همکاری، با شماره‌های رسمی واحد فروش تماس بگیرید:
            </p>
            <div className="space-y-2 font-spec text-sm font-bold text-[#00D2F8]" dir="ltr">
              {OFFICIAL_CONTACT.salesPhones.map((phone) => (
                <a key={phone} href={`tel:${phone}`} className="block hover:underline">
                  {phone}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-[#202D3A] text-xs text-[#8294A6]">
              تلفن دفتر مرکزی:{' '}
              <span className="font-spec text-[#F2F6F8]" dir="ltr">
                {OFFICIAL_CONTACT.hqPhones.join(' · ')}
              </span>
            </div>
          </div>

          <div className="ata-card rounded-xl p-5 space-y-2 border-[#D4AF37]/35 text-xs">
            <div className="font-bold text-[#D4AF37]">پیگیری وضعیت درخواست همکاری</div>
            <p className="text-[#C4C6CD] leading-relaxed">
              بررسی پرونده عاملیت و اعلام تاییدیه اعتباری پس از اتصال سامانه B2B به بک‌اند شرکت قلب
              صنعت جهان فعال خواهد شد.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

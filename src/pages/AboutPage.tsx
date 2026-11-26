import React, { useState } from 'react';
import { ArrowLeft, Award, Building2, Compass, Cpu, Eye, Shield } from 'lucide-react';
import {
  ASSETS,
  BRAND_REGISTRY,
  OFFICIAL_CONTACT,
  getBrandCodeSummary,
  getBrandNamesSummaryFa,
} from '../data/catalog';
import type { AppRoute } from '../components/Navbar';
import { BrandWordmark, OfficialAtaLogo } from '../components/BrandMarks';

interface AboutPageProps {
  onNavigate: (page: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [plateImgError, setPlateImgError] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <div className="text-xs text-[#8294A6] flex items-center gap-2">
          <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#00D2F8]">
            خانه
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#00D2F8]">درباره قلب صنعت جهان و آتا باتری</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          معرفی {OFFICIAL_CONTACT.parentCompanyFa} و مجموعه تخصصی آتا باتری (ATA Battery)
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl leading-relaxed">
          {OFFICIAL_CONTACT.businessBrandFa} (ATA Battery)، واحد تخصصی باتری{' '}
          {OFFICIAL_CONTACT.parentCompanyFa} (تأسیس {OFFICIAL_CONTACT.foundedYearFa}،{' '}
          {OFFICIAL_CONTACT.parkOriginFa})، در زمینه تأمین و عرضه باتری خودرو فعالیت می‌کند و{' '}
          برندهای قابل عرضه {getBrandNamesSummaryFa(BRAND_REGISTRY)} را در سبد محصولات خود ارائه
          می‌دهد.
        </p>
      </div>

      {/* Parent Company Card */}
      <div className="ata-card rounded-xl p-6 sm:p-8 border-[#D4AF37]/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#D4AF37] font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>شرکت مادر و مجموعه فعال در تأمین باتری</span>
          </span>
          <span className="text-[#8294A6]">
            تأسیس {OFFICIAL_CONTACT.foundedYearFa} · {OFFICIAL_CONTACT.parkOriginFa}
          </span>
        </div>
        <h2 className="text-xl font-bold text-[#F2F6F8]">{OFFICIAL_CONTACT.parentCompanyFa}</h2>
        <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
          {OFFICIAL_CONTACT.parentCompanyFa} در مسیر توسعه فعالیت‌های تجاری و سبد محصولات خود،
          تأمین و عرضه باتری‌های خودروهای سبک و سنگین و اقلام مرتبط را از طریق مجموعه{' '}
          <strong className="text-[#00D2F8]">آتا باتری (ATA Battery)</strong> انجام می‌دهد. در
          حال حاضر برندهای قابل عرضه{' '}
          <strong className="text-[#F2F6F8]">{getBrandNamesSummaryFa(BRAND_REGISTRY)}</strong> در
          سبد عرضه این مجموعه قرار دارند.
        </p>
      </div>

      {/* Brand Architecture Matrix: ATA Battery -> Supplied Brands */}
      <div className="ata-card rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#202D3A] pb-4">
          <h2 className="text-xl font-bold text-[#F2F6F8]">
            آتا باتری و برندهای قابل عرضه
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            {BRAND_REGISTRY.map((brand, idx) => (
              <React.Fragment key={brand.id}>
                {idx > 0 && <span className="text-[#202D3A]">|</span>}
                <BrandWordmark brand={brand} size="sm" />
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#C4C6CD] leading-relaxed">
          <div className="p-5 rounded-lg bg-[#F2F6F8] text-[#001325] border border-[#202D3A]/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#001F39]">تأمین و عرضه باتری خودرو</span>
            </div>
            <OfficialAtaLogo size="md" surface="clean" showPersianLabel={false} />
            <h3 className="text-base font-bold text-[#001325]">آتا باتری (ATA Battery)</h3>
            <p className="text-xs sm:text-sm text-[#202D3A]">
              مجموعه تخصصی تأمین و عرضه باتری خودرو، پشتیبانی خرید، خدمات گارانتی و پذیرش باتری
              فرسوده تمام برندها همزمان با خرید باتری جدید.
            </p>
          </div>

          {BRAND_REGISTRY.map((brand) => (
            <div
              key={brand.id}
              className="p-5 rounded-lg bg-[#07111D] border space-y-2"
              style={{ borderColor: `${brand.accentHex}55` }}
            >
              <div className="text-xs font-semibold" style={{ color: brand.accentHex }}>
                {brand.publicationStatus === 'published'
                  ? 'برند قابل عرضه (دارای کاتالوگ رسمی)'
                  : 'برند قابل عرضه (نیازمند استعلام)'}
              </div>
              <h3 className="text-base font-bold text-[#F2F6F8]">
                {brand.nameFa} ({brand.nameEn})
              </h3>
              <p className="text-xs sm:text-sm">{brand.summaryFa}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission, Vision, Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="ata-card rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>ماموریت</span>
          </div>
          <h2 className="text-lg font-bold text-[#F2F6F8]">تامین انرژی مطمئن برای حرکت</h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            ارائه باتری‌های راه‌انداز باکیفیت و مشخصات فنی دقیق برای مصرف‌کنندگان نهایی، ناوگان‌های
            حمل‌ونقل و شبکه توزیع تجاری در سراسر کشور.
          </p>
        </div>

        <div className="ata-card rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>چشم‌انداز</span>
          </div>
          <h2 className="text-lg font-bold text-[#F2F6F8]">ساده‌تر کردن انتخاب و خدمات باتری</h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            فراهم کردن امکان مقایسه دقیق مشخصات فنی، انتخاب آسان‌تر باتری مناسب خودرو و دریافت
            خدمات پشتیبانی و تعویض باتری فرسوده برای مشتریان و ناوگان‌ها.
          </p>
        </div>

        <div className="ata-card rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>ارزش‌های محوری</span>
          </div>
          <h2 className="text-lg font-bold text-[#F2F6F8]">صداقت فنی و اعتبار تجاری</h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            پایبندی به ارائه داده‌های واقعی کاتالوگ، پرهیز از ادعاهای غیرمستند و احترام به زمان و
            سرمایه مشتریان و شرکای تجاری.
          </p>
        </div>
      </div>

      {/* Technology & Quality Positioning (No factory imagery) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            <span>مشخصات فنی محصولات عرضه‌شده</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F2F6F8]">
            صفحات اکسپند شده و استاندارد ملی ایران در کاتالوگ زیما
          </h2>
          <p className="text-sm text-[#C4C6CD] leading-relaxed">
            در طراحی صفحات باتری‌های ثبت‌شده در کاتالوگ زیما از شبکه فلزی اکسپند شده (Expanded Metal
            Grids) با آلیاژ سرب-کلسیم استفاده می‌شود که موجب هدایت یکنواخت جریان، کاهش تخلیه
            خودبه‌خود و پایداری مناسب در برابر لرزش می‌شود.
          </p>
          <div className="p-4 rounded-lg bg-[#001325] border border-[#202D3A] flex items-center gap-3 text-xs">
            <Award className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <span className="text-[#F2F6F8]">
              شماره استاندارد ملی ایران ثبت‌شده در کاتالوگ:{' '}
              <strong className="font-spec text-[#D4AF37]" dir="ltr">
                {OFFICIAL_CONTACT.isiriStandard}
              </strong>
            </span>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="min-h-[42px] px-5 py-2.5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center gap-2 transition-colors"
            >
              <span>مشاهده کاتالوگ محصولات {getBrandCodeSummary(BRAND_REGISTRY)}</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-[#202D3A] bg-[#030F1B] aspect-[4/3]">
            {!plateImgError ? (
              <img
                src={ASSETS.plateTech}
                alt="نمای نزدیک صفحات اکسپند شده سرب-کلسیم باتری"
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setPlateImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs text-[#8294A6]">
                Expanded Metal Grid Technology
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

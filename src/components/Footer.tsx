import React from 'react';
import { Globe, MapPin, Phone, RotateCcw } from 'lucide-react';
import {
  BRAND_REGISTRY,
  OFFICIAL_CONTACT,
  getBrandCodeSummary,
} from '../data/catalog';
import { AtaLogoMark } from './BrandMarks';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (page: AppRoute) => void;
  onReplayIntro?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onReplayIntro }) => {
  return (
    <footer className="bg-[#030F1B] border-t border-[#202D3A] text-[#8294A6] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#202D3A]">
          {/* Corporate & Product Identity */}
          <div className="space-y-4">
            <AtaLogoMark surface="transparent" />
            <p className="leading-relaxed text-[#8294A6]">
              واحد تخصصی باتری{' '}
              <strong className="text-[#F2F6F8] font-semibold">
                {OFFICIAL_CONTACT.parentCompanyFa}
              </strong>{' '}
              (تأسیس {OFFICIAL_CONTACT.foundedYearFa}، {OFFICIAL_CONTACT.parkOriginFa}) با هویت{' '}
              <strong className="text-[#00D2F8] font-semibold">
                {OFFICIAL_CONTACT.businessBrandFa} ({OFFICIAL_CONTACT.businessBrandEn})
              </strong>
              ؛ فعال در زمینه تأمین و عرضه باتری خودرو و برندهای قابل عرضه{' '}
              {BRAND_REGISTRY.map((b, idx) => (
                <React.Fragment key={b.id}>
                  {idx > 0 && ' و '}
                  <strong className="font-semibold" style={{ color: b.accentHex }}>
                    {b.nameFa} ({b.nameEn})
                  </strong>
                </React.Fragment>
              ))}
              .
            </p>
            <p className="text-[11px] text-[#8294A6]">
              استاندارد ملی ایران (کاتالوگ رسمی):{' '}
              <span className="font-spec text-[#D4AF37] font-semibold" dir="ltr">
                {OFFICIAL_CONTACT.isiriStandard}
              </span>
            </p>
          </div>

          {/* Primary Navigation */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#F2F6F8]">دسترسی سریع</h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  صفحه اصلی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  کاتالوگ محصولات ({getBrandCodeSummary(BRAND_REGISTRY)})
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('selector')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  انتخابگر هوشمند باتری خودرو
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cart')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  سبد خرید و تعویض باتری فرسوده
                </button>
              </li>
              {onReplayIntro && (
                <li>
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    className="hover:text-[#00D2F8] transition-colors inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="h-3 w-3 text-[#00D2F8]" aria-hidden="true" />
                    <span>نمایش مجدد مقدمه سینمایی</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Corporate & Services */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#F2F6F8]">خدمات و منابع فنی</h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('warranty')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  گارانتی و استعلام سریال
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  پیگیری وضعیت سفارش
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  مرکز دانش فنی آتا باتری
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('downloads')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  مرکز دانلود و کاتالوگ PDF
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('partnership')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  همکاری تجاری و اخذ عاملیت
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  درباره قلب صنعت جهان و آتا باتری
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#00D2F8] transition-colors"
                >
                  تماس با ما
                </button>
              </li>
            </ul>
          </div>

          {/* Official Contact Details from Catalog PDF */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#F2F6F8]">اطلاعات تماس رسمی</h3>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] text-[#8294A6]">تلفن دفتر مرکزی:</span>
                  <div className="flex flex-wrap gap-x-3 font-spec text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.hqPhones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/-/g, '')}`}
                        className="hover:text-[#00D2F8]"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] text-[#8294A6]">خطوط فروش و شبکه‌های اجتماعی:</span>
                  <div className="flex flex-wrap gap-x-3 font-spec text-[#F2F6F8]" dir="ltr">
                    {OFFICIAL_CONTACT.salesPhones.map((phone) => (
                      <a key={phone} href={`tel:${phone}`} className="hover:text-[#00D2F8]">
                        {phone}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Globe className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-wrap gap-x-3 font-spec text-[#F2F6F8]" dir="ltr">
                  {OFFICIAL_CONTACT.websites.map((site) => (
                    <a
                      key={site}
                      href={`https://${site}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#00D2F8] hover:underline underline-offset-4 transition-colors"
                    >
                      {site}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#00D2F8] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed text-[#C4C6CD]">{OFFICIAL_CONTACT.addressFa}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8294A6]">
          <p>
            تمامی حقوق مادی و معنوی متعلق به {OFFICIAL_CONTACT.parentCompanyFa} (آتا باتری) است.
          </p>
          <p className="font-spec tracking-wider uppercase" dir="ltr">
            {OFFICIAL_CONTACT.parentCompanyEn} · {OFFICIAL_CONTACT.businessBrandEn} ·{' '}
            {getBrandCodeSummary(BRAND_REGISTRY, ' · ')}
          </p>
        </div>
      </div>
    </footer>
  );
};

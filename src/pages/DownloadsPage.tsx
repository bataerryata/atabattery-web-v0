import React from 'react';
import { ArrowLeft, Download, ExternalLink, FileText, PhoneCall } from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  DOWNLOAD_RESOURCES,
  OFFICIAL_CATALOG_PDF_URL,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  getBrandById,
  getBrandCodeSummary,
  type BrandDefinition,
} from '../data/catalog';
import { Breadcrumb, StatusBadge } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface DownloadsPageProps {
  onNavigate: (page: AppRoute, productId?: string) => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({
  onNavigate,
  onInquireAsa,
  onInquireBrand,
}) => {
  const brandCodes = getBrandCodeSummary(BRAND_REGISTRY);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'مرکز دانلود کاتالوگ و دیتاشیت' },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          مرکز دانلود کاتالوگ رسمی و مستندات فنی آتا باتری
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          فایل رسمی کاتالوگ باتری‌های {OFFICIAL_CONTACT.parentCompanyFa} (آتا باتری) و وضعیت شفاف
          مستندات فنی برندهای {brandCodes}.
        </p>
      </div>

      {/* Featured Official Catalog PDF Card */}
      <div className="ata-card rounded-xl p-6 sm:p-8 border-[#00D2F8]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <StatusBadge tone="cyan">سند رسمی تاییدشده کاتالوگ</StatusBadge>
          <h2 className="text-xl font-bold text-[#F2F6F8]">
            کاتالوگ کامل باتری‌های شرکت قلب صنعت جهان (نسخه رسمی PDF)
          </h2>
          <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
            شامل مشخصات کامل تمامی {CATALOG_PRODUCTS.length} مدل رسمی ثبت‌شده در کاتالوگ فعلی،
            جداول ابعاد قالب، پروفیل‌های پایه و راه‌های ارتباطی رسمی.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={OFFICIAL_CATALOG_PDF_URL}
            download="Ghalb-Sanat-Jahan-ATA-ZIMA-Catalog.pdf"
            data-testid="download-official-catalog-pdf"
            className="min-h-[44px] px-5 py-2.5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>دانلود مستقیم کاتالوگ (PDF)</span>
          </a>

          <a
            href={OFFICIAL_CATALOG_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <ExternalLink className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
            <span>مشاهده آنلاین PDF</span>
          </a>
        </div>
      </div>

      {/* Resource Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DOWNLOAD_RESOURCES.map((res) => {
          const brandDef = res.brand === 'ATA' ? undefined : getBrandById(res.brand, BRAND_REGISTRY);
          const isInquiryOnly = !res.url;

          return (
            <article
              key={res.id}
              data-testid={`download-resource-${res.id}`}
              className="ata-card rounded-xl p-6 flex flex-col justify-between gap-4"
              style={
                isInquiryOnly && brandDef
                  ? { borderColor: `${brandDef.accentHex}66` }
                  : undefined
              }
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#8294A6] inline-flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                    <span>{res.categoryFa}</span>
                  </span>
                  <StatusBadge tone={res.url ? 'cyan' : 'gold'}>{res.statusFa}</StatusBadge>
                </div>
                <h3 className="text-base font-bold text-[#F2F6F8] leading-snug">{res.titleFa}</h3>
                <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                  {res.descriptionFa}
                </p>
              </div>

              <div className="pt-4 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3">
                <span className="font-spec text-[11px] text-[#8294A6]" dir="ltr">
                  {res.brand} · {res.fileType}
                </span>

                {res.url ? (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-4 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-bold text-[#00D2F8] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>دریافت از کاتالوگ رسمی</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (brandDef && onInquireBrand) {
                        onInquireBrand(brandDef);
                      } else {
                        onInquireAsa();
                      }
                    }}
                    style={brandDef ? { backgroundColor: brandDef.accentHex } : undefined}
                    className="min-h-[38px] px-4 py-2 rounded-md bg-[#D4AF37] hover:opacity-90 text-[#001325] text-xs font-bold inline-flex items-center gap-1.5 transition-opacity"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>استعلام کاتالوگ {res.brand}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick Spec Sheet Links per Catalog Model */}
      <div className="ata-card rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#F2F6F8]">
            دسترسی مستقیم به برگه مشخصات آنلاین مدل‌های رسمی کاتالوگ
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-bold text-[#00D2F8] hover:underline inline-flex items-center gap-1"
          >
            <span>کاتالوگ کامل</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CATALOG_PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigate('product', p.id)}
              className="p-3 rounded-lg bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-right flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-xs font-bold text-[#F2F6F8]">{p.shortTitleFa}</div>
                <div className="text-[11px] text-[#8294A6] font-spec" dir="ltr">
                  {p.brand} ·{' '}
                  {typeof p.capacityAh === 'number' ? `${p.capacityAh} Ah` : UNAVAILABLE_LABEL}
                  {typeof p.cca === 'number' ? ` · ${p.cca} CCA` : ''}
                  {p.construction ? ` · ${p.construction}` : ''}
                </div>
              </div>
              <ArrowLeft className="h-3.5 w-3.5 text-[#00D2F8] shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

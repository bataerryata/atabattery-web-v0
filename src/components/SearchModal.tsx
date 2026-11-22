import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Download, Search, Sparkles } from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  DOWNLOAD_RESOURCES,
  KNOWLEDGE_ARTICLES,
  UNAVAILABLE_LABEL,
  getBrandProducts,
  getDynamicCapacities,
  type BrandDefinition,
} from '../data/catalog';
import { globalSearchSite, type CatalogFilterState } from '../utils/catalogLogic';
import { Modal } from './ui/Modal';
import type { AppRoute } from './Navbar';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: AppRoute, productId?: string) => void;
  onNavigateCatalogPreset: (preset: Partial<CatalogFilterState>) => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onNavigate,
  onNavigateCatalogPreset,
  onInquireAsa,
  onInquireBrand,
}) => {
  const [query, setQuery] = useState('');

  const dynamicCapacities = useMemo(() => getDynamicCapacities(CATALOG_PRODUCTS), []);

  const results = useMemo(
    () =>
      globalSearchSite(
        query,
        CATALOG_PRODUCTS,
        KNOWLEDGE_ARTICLES,
        DOWNLOAD_RESOURCES,
        BRAND_REGISTRY,
      ),
    [query],
  );

  const inquiryBrands = useMemo(
    () =>
      BRAND_REGISTRY.filter(
        (b) =>
          b.publicationStatus !== 'published' ||
          getBrandProducts(b.id, CATALOG_PRODUCTS).length === 0,
      ),
    [],
  );

  const handleSelectProduct = (productId: string) => {
    onClose();
    onNavigate('product', productId);
  };

  const handleCapacityChip = (cap: number) => {
    onClose();
    onNavigateCatalogPreset({ brand: 'all', capacityAh: cap });
  };

  const handleBrandAction = (brand: BrandDefinition) => {
    onClose();
    const hasProducts = getBrandProducts(brand.id, CATALOG_PRODUCTS).length > 0;
    if (brand.publicationStatus === 'published' && hasProducts) {
      onNavigateCatalogPreset({ brand: brand.id });
    } else if (onInquireBrand) {
      onInquireBrand(brand);
    } else if (brand.id === 'ASA') {
      onInquireAsa();
    } else {
      onNavigateCatalogPreset({ brand: brand.id });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="جستجو در کاتالوگ، برندها، دانش فنی و مستندات آتا باتری"
      subtitle="جستجو بر اساس برند، کد مدل (SMF56010 / LM65010)، ظرفیت (Ah)، ابعاد قالب یا مقالات فنی"
      testId="global-search-modal"
    >
      <div className="space-y-5">
        <div className="relative">
          <Search
            className="h-4 w-4 text-[#00D2F8] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            data-autofocus="true"
            data-testid="global-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: 74، SMF56010، سیلد، اکسپند، کاتالوگ..."
            className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md pr-10 pl-3 text-sm text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
          />
        </div>

        {/* Quick Capacity Shortcuts & Dynamic Inquiry Brands */}
        <div className="space-y-2">
          <span className="block text-[11px] font-semibold text-[#8294A6]">
            دسترسی سریع بر اساس ظرفیت کاتالوگ و برندهای استعلامی:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {dynamicCapacities.map((cap) => (
              <button
                key={cap}
                type="button"
                dir="ltr"
                onClick={() => handleCapacityChip(cap)}
                className="min-h-[32px] px-2.5 py-1 rounded border border-[#202D3A] bg-[#07111D] hover:border-[#00D2F8] font-spec text-xs font-bold text-[#F2F6F8] transition-colors"
              >
                {cap} Ah
              </button>
            ))}
            {inquiryBrands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => handleBrandAction(brand)}
                style={{ borderColor: `${brand.accentHex}73`, color: brand.accentHex }}
                className="min-h-[32px] px-3 py-1 rounded border bg-[#07111D] hover:bg-[#0D1B2A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>استعلام برند {brand.nameEn}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Matched Brands */}
        {query.trim().length > 0 && results.brands.length > 0 && (
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#D4AF37]">برندهای ثبت‌شده</span>
            <div className="flex flex-wrap gap-2">
              {results.brands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => handleBrandAction(brand)}
                  className="px-3 py-2 rounded-lg bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-right text-xs flex items-center gap-2 transition-colors"
                >
                  <span className="font-bold text-[#F2F6F8]">
                    {brand.nameFa} ({brand.nameEn})
                  </span>
                  <span className="text-[11px]" style={{ color: brand.accentHex }}>
                    {brand.statusFa}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Matched Products */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#00D2F8]">محصولات ثبت‌شده در کاتالوگ</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateCatalogPreset({ searchQuery: query });
              }}
              className="text-[#8294A6] hover:text-[#00D2F8] inline-flex items-center gap-1"
            >
              <span>نمایش در کاتالوگ</span>
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {results.products.length === 0 ? (
            <p className="text-xs text-[#8294A6] p-3 rounded-lg bg-[#07111D] border border-[#202D3A]">
              مدلی با این عبارت در کاتالوگ منتشرشده فعلی یافت نشد. برای برندهای نیازمند استعلام
              می‌توانید از دکمه‌های استعلام بالا استفاده کنید.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto">
              {results.products.map((p) => {
                const capText = typeof p.capacityAh === 'number' ? `${p.capacityAh} Ah` : p.categoryFa;
                const ccaText = typeof p.cca === 'number' ? `${p.cca} CCA` : UNAVAILABLE_LABEL;
                const typeText = p.caseType ? `Type ${p.caseType}` : p.brand;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProduct(p.id)}
                    className="p-3 rounded-lg bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-right flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F2F6F8] truncate">
                        {p.shortTitleFa}
                      </div>
                      <div className="text-[11px] text-[#8294A6] font-spec" dir="ltr">
                        {p.brand} · {capText} · {ccaText} · {typeText}
                      </div>
                    </div>
                    <span className="font-spec text-[11px] font-bold text-[#00D2F8] shrink-0" dir="ltr">
                      {p.modelCode}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Matched Articles & Downloads */}
        {(results.articles.length > 0 || results.downloads.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#202D3A]">
            {results.articles.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#F2F6F8] flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
                  <span>مرکز دانش فنی</span>
                </div>
                {results.articles.slice(0, 2).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('knowledge');
                    }}
                    className="w-full p-2.5 rounded bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8] text-right text-xs text-[#C4C6CD] hover:text-[#F2F6F8] transition-colors"
                  >
                    <span className="block font-semibold text-[#F2F6F8]">{a.titleFa}</span>
                    <span className="text-[10px] text-[#8294A6]">{a.categoryFa}</span>
                  </button>
                ))}
              </div>
            )}

            {results.downloads.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#F2F6F8] flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>مرکز دانلود و مستندات</span>
                </div>
                {results.downloads.slice(0, 2).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('downloads');
                    }}
                    className="w-full p-2.5 rounded bg-[#07111D] border border-[#202D3A] hover:border-[#D4AF37] text-right text-xs text-[#C4C6CD] hover:text-[#F2F6F8] transition-colors"
                  >
                    <span className="block font-semibold text-[#F2F6F8]">{d.titleFa}</span>
                    <span className="text-[10px] text-[#D4AF37]">{d.statusFa}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

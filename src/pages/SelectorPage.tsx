import React, { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  UNAVAILABLE_LABEL,
  getBrandNamesSummaryFa,
  type BatteryProduct,
  type BrandDefinition,
} from '../data/catalog';
import { DEFAULT_CATALOG_FILTERS, filterAndSortProducts } from '../utils/catalogLogic';
import { InteractiveVehicleSelector } from '../components/InteractiveVehicleSelector';
import { Breadcrumb, StepProgress } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface SelectorPageProps {
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
}

const SELECTOR_STEPS = [
  { id: 'vehicle-type', label: 'خودرو یا موتورسیکلت', description: 'انتخاب نوع وسیله نقلیه' },
  { id: 'vehicle', label: 'سازنده، مدل و سال', description: 'یا انتخاب دستی مشخصات' },
  { id: 'specs', label: 'ظرفیت، ابعاد و نوع', description: 'Ah · L×W×H · Sealed' },
  { id: 'result', label: 'پیشنهاد و استعلام فنی', description: 'تطبیق کاتالوگ رسمی' },
];

export const SelectorPage: React.FC<SelectorPageProps> = ({
  onNavigate,
  onAddToCart,
  onInquireAsa,
  onInquireBrand,
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [quickSearch, setQuickSearch] = useState('');

  const searchMatches: BatteryProduct[] = useMemo(() => {
    if (!quickSearch.trim()) return [];
    return filterAndSortProducts(CATALOG_PRODUCTS, {
      ...DEFAULT_CATALOG_FILTERS,
      searchQuery: quickSearch,
    });
  }, [quickSearch]);

  const handleResetAll = () => {
    setResetKey((k) => k + 1);
    setActiveStepIndex(0);
    setQuickSearch('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Breadcrumb
            items={[
              { label: 'خانه', onClick: () => onNavigate('home') },
              { label: 'انتخابگر هوشمند باتری' },
            ]}
          />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
            انتخابگر هوشمند باتری خودرو و موتورسیکلت (آتا باتری · {getBrandNamesSummaryFa(BRAND_REGISTRY)})
          </h1>
          <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
            ابتدا نوع وسیله نقلیه (خودرو سواری یا موتورسیکلت) را انتخاب کنید یا مستقیماً از حالت
            انتخاب دستی بر اساس آمپراژ، ابعاد فیزیکی قالب و ساختار سیلد/غیرسیلد استفاده نمایید.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetAll}
          className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
          <span>بازنشانی کل انتخابگر</span>
        </button>
      </div>

      {/* Animated Energy Progress Stepper */}
      <StepProgress steps={SELECTOR_STEPS} currentIndex={activeStepIndex} />

      {/* Full Interactive Vehicle Selector (Car + Motorcycle + Manual Workflows) */}
      <InteractiveVehicleSelector
        key={resetKey}
        variant="page"
        initialVehicleType="car"
        onNavigate={onNavigate}
        onAddToCart={onAddToCart}
        onInquireAsa={onInquireAsa}
        onInquireBrand={onInquireBrand}
        onStepStateChange={setActiveStepIndex}
      />

      {/* Quick Model Code / Capacity Search Strip */}
      <div className="ata-card rounded-xl p-6 space-y-4">
        <label htmlFor="selector-quick-search" className="block text-sm font-bold text-[#F2F6F8]">
          جستجوی سریع کد مدل یا ظرفیت در کاتالوگ رسمی محصولات
        </label>
        <div className="relative max-w-xl">
          <Search
            className="h-4 w-4 text-[#8294A6] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="selector-quick-search"
            type="search"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="مثال: SMF57410 یا LM65010 یا 150"
            className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md pr-10 pl-3 text-xs text-[#F2F6F8] focus:outline-none"
          />
        </div>

        {quickSearch.trim() !== '' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {searchMatches.length === 0 ? (
              <p className="text-xs text-[#8294A6]">مدلی با این عبارت در کاتالوگ فعلی پیدا نشد.</p>
            ) : (
              searchMatches.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-md bg-[#07111D] border border-[#202D3A] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#F2F6F8]">{m.shortTitleFa}</div>
                    <div className="text-[#8294A6] font-spec" dir="ltr">
                      {m.brand} ·{' '}
                      {typeof m.capacityAh === 'number' ? `${m.capacityAh} Ah` : UNAVAILABLE_LABEL}
                      {typeof m.cca === 'number' ? ` · ${m.cca} CCA` : ''}
                      {m.construction ? ` · ${m.construction}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('product', m.id)}
                    className="px-3 py-1.5 rounded bg-[#00D2F8] text-[#001325] font-bold shrink-0"
                  >
                    مشاهده
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

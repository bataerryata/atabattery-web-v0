import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  LayoutGrid,
  List,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  UNAVAILABLE_LABEL,
  getBrandById,
  getBrandCodeSummary,
  getBrandNamesSummaryFa,
  getBrandProducts,
  getConstructionLabelFa,
  getDynamicCapacities,
  getDynamicCaseTypes,
  getDynamicCategories,
  getDynamicConstructions,
  getDynamicDimensionProfiles,
  getDynamicVoltages,
  getPublishedBrands,
  type BatteryCategory,
  type BatteryConstruction,
  type BrandDefinition,
  type CaseType,
  type ProductBrand,
} from '../data/catalog';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
  paginateItems,
  type CatalogFilterState,
  type SortOption,
} from '../utils/catalogLogic';
import {
  BrandInquiryNoticeCard,
  BrandSelectorTabs,
  CapacityEnergyScale,
} from '../components/BrandMarks';
import {
  Breadcrumb,
  Drawer,
  EmptyState,
  Pagination,
  ProductCard,
} from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface CatalogPageProps {
  initialPreset?: Partial<CatalogFilterState> | null;
  onConsumePreset?: () => void;
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialPreset,
  onConsumePreset,
  onNavigate,
  onAddToCart,
  onInquireAsa,
  onInquireBrand,
}) => {
  const [filters, setFilters] = useState<CatalogFilterState>(() => ({
    ...DEFAULT_CATALOG_FILTERS,
    ...(initialPreset ?? {}),
  }));
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(6);

  useEffect(() => {
    if (initialPreset) {
      setFilters({ ...DEFAULT_CATALOG_FILTERS, ...initialPreset });
      setPage(1);
      onConsumePreset?.();
    }
  }, [initialPreset, onConsumePreset]);

  const updateFilters = (updater: (prev: CatalogFilterState) => CatalogFilterState) => {
    setFilters(updater);
    setPage(1);
  };

  const publishedBrands = useMemo(
    () => getPublishedBrands(BRAND_REGISTRY, CATALOG_PRODUCTS),
    [],
  );
  const defaultPublishedBrand = publishedBrands[0];

  const selectedBrandDef = useMemo(
    () => (filters.brand === 'all' ? undefined : getBrandById(filters.brand, BRAND_REGISTRY)),
    [filters.brand],
  );
  const isSelectedBrandInquiryOnly = Boolean(
    selectedBrandDef &&
      (selectedBrandDef.publicationStatus !== 'published' ||
        getBrandProducts(selectedBrandDef.id, CATALOG_PRODUCTS).length === 0),
  );

  const dynamicCategories = useMemo(
    () => getDynamicCategories(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );
  const dynamicCapacities = useMemo(
    () => getDynamicCapacities(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );
  const dynamicDimensions = useMemo(
    () => getDynamicDimensionProfiles(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );

  const dynamicVoltages = useMemo(
    () => getDynamicVoltages(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );

  const dynamicConstructions = useMemo(
    () => getDynamicConstructions(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );

  const dynamicCaseTypes = useMemo(
    () => getDynamicCaseTypes(CATALOG_PRODUCTS, filters.brand),
    [filters.brand],
  );

  const filteredProducts = useMemo(
    () => filterAndSortProducts(CATALOG_PRODUCTS, filters),
    [filters],
  );

  const paginated = useMemo(
    () => paginateItems(filteredProducts, page, pageSize),
    [filteredProducts, page, pageSize],
  );

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.brand !== 'all' ||
    filters.category !== 'all' ||
    filters.capacityAh !== 'all' ||
    filters.voltage !== 'all' ||
    filters.construction !== 'all' ||
    filters.caseType !== 'all' ||
    (filters.dimensionsKey ?? 'all') !== 'all' ||
    (filters.compatibilityStatus ?? 'all') !== 'all' ||
    (filters.priceStockStatus ?? 'all') !== 'all';

  const triggerBrandInquiry = (brand: BrandDefinition) => {
    if (onInquireBrand) {
      onInquireBrand(brand);
    } else {
      onInquireAsa();
    }
  };

  const renderFilterFields = (idPrefix: string) => (
    <div className="space-y-5 text-xs">
      {/* Category */}
      <div className="space-y-2">
        <span className="block font-bold text-[#F2F6F8]">دسته‌بندی کاربری</span>
        <div
          role="group"
          aria-label="فیلتر دسته‌بندی باتری"
          className="flex flex-wrap gap-1.5 p-1 rounded-md bg-[#07111D] border border-[#202D3A]"
        >
          <button
            type="button"
            onClick={() => updateFilters((f) => ({ ...f, category: 'all' }))}
            className={`min-h-[34px] flex-1 px-2 py-1 rounded text-xs font-semibold transition-colors ${
              filters.category === 'all'
                ? 'bg-[#00D2F8] text-[#001325]'
                : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
            }`}
          >
            همه
          </button>
          {dynamicCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                updateFilters((f) => ({ ...f, category: cat.id as 'all' | BatteryCategory }))
              }
              className={`min-h-[34px] flex-1 px-2 py-1 rounded text-xs font-semibold transition-colors ${
                filters.category === cat.id
                  ? 'bg-[#00D2F8] text-[#001325]'
                  : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
              }`}
            >
              {cat.shortLabelFa}
            </button>
          ))}
        </div>
      </div>

      {/* Capacity Ah */}
      <div className="space-y-2 pt-3 border-t border-[#202D3A]">
        <span className="block font-bold text-[#F2F6F8]">ظرفیت باتری (Ah)</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateFilters((f) => ({ ...f, capacityAh: 'all' }))}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-medium border transition-colors ${
              filters.capacityAh === 'all'
                ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
            }`}
          >
            همه
          </button>
          {dynamicCapacities.map((cap) => (
            <button
              key={cap}
              type="button"
              onClick={() => updateFilters((f) => ({ ...f, capacityAh: cap }))}
              className={`min-h-[32px] px-2.5 py-1 rounded font-spec text-xs font-semibold border transition-colors ${
                filters.capacityAh === cap
                  ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                  : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
              }`}
              dir="ltr"
            >
              {cap} Ah
            </button>
          ))}
        </div>
      </div>

      {/* Voltage & Construction */}
      {(dynamicVoltages.length > 0 || dynamicConstructions.length > 0) && (
        <div className="space-y-3 pt-3 border-t border-[#202D3A]">
          {dynamicVoltages.length > 0 && (
            <div>
              <label htmlFor={`${idPrefix}-voltage`} className="block font-bold text-[#F2F6F8] mb-1.5">
                ولتاژ اسمی
              </label>
              <select
                id={`${idPrefix}-voltage`}
                value={String(filters.voltage)}
                onChange={(e) =>
                  updateFilters((f) => ({
                    ...f,
                    voltage: e.target.value === 'all' ? 'all' : Number(e.target.value),
                  }))
                }
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
              >
                <option value="all">همه ولتاژها</option>
                {dynamicVoltages.map((v) => (
                  <option key={v} value={String(v)}>
                    {v} V
                  </option>
                ))}
              </select>
            </div>
          )}

          {dynamicConstructions.length > 0 && (
            <div>
              <label
                htmlFor={`${idPrefix}-construction`}
                className="block font-bold text-[#F2F6F8] mb-1.5"
              >
                نوع ساختار
              </label>
              <select
                id={`${idPrefix}-construction`}
                value={filters.construction}
                onChange={(e) =>
                  updateFilters((f) => ({
                    ...f,
                    construction: e.target.value as 'all' | BatteryConstruction,
                  }))
                }
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
              >
                <option value="all">همه ساختارها</option>
                {dynamicConstructions.map((cons) => (
                  <option key={cons} value={cons}>
                    {getConstructionLabelFa(cons)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Case Type & Exact Dimensions */}
      {(dynamicCaseTypes.length > 0 || dynamicDimensions.length > 0) && (
        <div className="space-y-3 pt-3 border-t border-[#202D3A]">
          {dynamicCaseTypes.length > 0 && (
            <div>
              <label htmlFor={`${idPrefix}-case-type`} className="block font-bold text-[#F2F6F8] mb-1.5">
                تیپ قالب (Type)
              </label>
              <select
                id={`${idPrefix}-case-type`}
                value={filters.caseType}
                onChange={(e) =>
                  updateFilters((f) => ({ ...f, caseType: e.target.value as 'all' | CaseType }))
                }
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
              >
                <option value="all">همه تیپ‌های قالب</option>
                {dynamicCaseTypes.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>
          )}

          {dynamicDimensions.length > 0 && (
            <div>
              <label htmlFor={`${idPrefix}-dimensions`} className="block font-bold text-[#F2F6F8] mb-1.5">
                ابعاد دقیق جدول (L×W×H)
              </label>
              <select
                id={`${idPrefix}-dimensions`}
                value={filters.dimensionsKey ?? 'all'}
                onChange={(e) => updateFilters((f) => ({ ...f, dimensionsKey: e.target.value }))}
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
              >
                <option value="all">همه ابعاد کاتالوگ</option>
                {dynamicDimensions.map((dim) => (
                  <option key={dim.key} value={dim.key}>
                    {dim.dimensionsMm} — {dim.labelFa}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Honest Compatibility & Price/Stock Status Filters */}
      <div className="space-y-3 pt-3 border-t border-[#202D3A]">
        <div>
          <label htmlFor={`${idPrefix}-compat`} className="block font-bold text-[#F2F6F8] mb-1.5">
            وضعیت سازگاری خودرویی
          </label>
          <select
            id={`${idPrefix}-compat`}
            value={filters.compatibilityStatus ?? 'all'}
            onChange={(e) =>
              updateFilters((f) => ({
                ...f,
                compatibilityStatus: e.target.value as 'all' | 'نیازمند استعلام',
              }))
            }
            className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="نیازمند استعلام">نیازمند استعلام کارشناسی</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-pricestock`} className="block font-bold text-[#F2F6F8] mb-1.5">
            وضعیت قیمت و موجودی
          </label>
          <select
            id={`${idPrefix}-pricestock`}
            value={filters.priceStockStatus ?? 'all'}
            onChange={(e) =>
              updateFilters((f) => ({
                ...f,
                priceStockStatus: e.target.value as 'all' | 'نیازمند استعلام',
              }))
            }
            className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="نیازمند استعلام">نیازمند استعلام واحد فروش</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => updateFilters(() => DEFAULT_CATALOG_FILTERS)}
          className="w-full min-h-[38px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#00D2F8]/50 text-[#00D2F8] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#00D2F8]/10 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>پاک کردن همه فیلترها</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: `کاتالوگ محصولات (${getBrandCodeSummary(BRAND_REGISTRY)})` },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          کاتالوگ تخصصی باتری‌های {getBrandNamesSummaryFa(BRAND_REGISTRY)}
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          مشخصات فنی، کدهای مدل، ابعاد، جریان استارت سرد (CCA) و اوزان مندرج برای برندهای دارای
          کاتالوگ رسمی مطابق مستندات شرکت قلب صنعت جهان (آتا باتری) ارائه شده‌اند. برندهای بدون
          دیتاشیت دیجیتال با وضعیت شفاف استعلامی نمایش داده می‌شوند.
        </p>
      </div>

      {/* Top Brand, Search, Sort & View Controls Bar */}
      <div className="ata-card rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#202D3A]">
          <div className="space-y-1">
            <span className="block text-xs font-semibold text-[#00D2F8]">انتخاب برند قابل عرضه</span>
            <p className="text-[11px] text-[#8294A6]">
              هر برند در سبد محصولات آتا باتری هویت، مشخصات و وضعیت انتشار مستقل دارد.
            </p>
          </div>
          <BrandSelectorTabs
            selectedBrand={filters.brand}
            onSelectBrand={(brand: 'all' | ProductBrand) =>
              updateFilters((f) => ({
                ...f,
                brand,
                category: 'all',
                capacityAh: 'all',
                voltage: 'all',
                construction: 'all',
                caseType: 'all',
                dimensionsKey: 'all',
              }))
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5 space-y-1.5">
            <label htmlFor="catalog-search-input" className="block text-xs font-medium text-[#C4C6CD]">
              جستجو بر اساس نام، برند، کد مدل، ابعاد یا ظرفیت (Ah)
            </label>
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#8294A6] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search-input"
                type="search"
                value={filters.searchQuery}
                onChange={(e) => updateFilters((f) => ({ ...f, searchQuery: e.target.value }))}
                placeholder="مثال: SMF56010 یا LM65010 یا 74"
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md pr-10 pl-3 text-sm text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label htmlFor="catalog-sort-select" className="block text-xs font-medium text-[#C4C6CD]">
              مرتب‌سازی
            </label>
            <div className="relative">
              <ArrowUpDown
                className="h-4 w-4 text-[#8294A6] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="catalog-sort-select"
                value={filters.sortBy}
                onChange={(e) =>
                  updateFilters((f) => ({ ...f, sortBy: e.target.value as SortOption }))
                }
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md pr-9 pl-3 text-xs text-[#F2F6F8] focus:outline-none"
              >
                <option value="capacity-asc">ظرفیت: کم به زیاد (Ah)</option>
                <option value="capacity-desc">ظرفیت: زیاد به کم (Ah)</option>
                <option value="cca-desc">قدرت استارت سرد (CCA): بیشترین</option>
                <option value="weight-asc">وزن: سبک‌ترین به سنگین‌ترین</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-end gap-2">
            {/* Mobile Filter Drawer Trigger */}
            <button
              type="button"
              data-testid="mobile-filter-trigger"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden min-h-[40px] px-3.5 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
              <span>فیلترهای فنی</span>
            </button>

            {/* Desktop Sidebar Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="hidden lg:inline-flex min-h-[40px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] items-center gap-1.5"
            >
              {sidebarOpen ? (
                <PanelRightClose className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
              ) : (
                <PanelRightOpen className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
              )}
              <span>{sidebarOpen ? 'بستن سایدبار فیلتر' : 'نمایش سایدبار فیلتر'}</span>
            </button>

            {/* View Mode Toggle: Grid / List */}
            <div
              role="group"
              aria-label="نحوه نمایش محصولات"
              className="inline-flex items-center gap-1 p-1 rounded-md bg-[#07111D] border border-[#202D3A]"
            >
              <button
                type="button"
                aria-label="نمایش شبکه‌ای"
                data-testid="catalog-view-grid"
                onClick={() => setViewMode('grid')}
                className={`min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#00D2F8] text-[#001325]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">شبکه‌ای</span>
              </button>
              <button
                type="button"
                aria-label="نمایش لیستی"
                data-testid="catalog-view-list"
                onClick={() => setViewMode('list')}
                className={`min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#00D2F8] text-[#001325]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">لیستی</span>
              </button>
            </div>
          </div>
        </div>

        {/* Connected Capacity Energy Scale (Desktop & Mobile Quick Filter) */}
        <div className="pt-3 border-t border-[#202D3A]">
          <CapacityEnergyScale
            selectedCapacity={filters.capacityAh}
            capacities={dynamicCapacities}
            disabled={isSelectedBrandInquiryOnly}
            resultCount={filteredProducts.length}
            onSelectCapacity={(cap) => updateFilters((f) => ({ ...f, capacityAh: cap }))}
          />
        </div>

        {/* Status Summary Strip */}
        <div className="pt-3 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#8294A6]">
          <div className="flex flex-wrap items-center gap-3">
            <span data-testid="catalog-result-count">
              نمایش <strong className="font-spec text-[#F2F6F8]">{filteredProducts.length}</strong> مدل
              ثبت‌شده
            </span>
            <span className="text-[#202D3A]" aria-hidden="true">
              |
            </span>
            <span>
              قیمت، موجودی و تطبیق خودرویی:{' '}
              <strong className="text-[#D4AF37]">{UNAVAILABLE_LABEL}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="catalog-pagesize" className="text-[11px] text-[#8294A6]">
              تعداد در صفحه:
            </label>
            <select
              id="catalog-pagesize"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 bg-[#07111D] border border-[#202D3A] rounded px-2 font-spec text-xs text-[#F2F6F8]"
            >
              <option value={6}>6</option>
              <option value={12}>12</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout: Desktop Collapsible FilterSidebar + Results Grid/List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {sidebarOpen && (
          <aside
            aria-label="سایدبار فیلتر فنی"
            data-testid="catalog-filter-sidebar"
            className="hidden lg:block lg:col-span-3 ata-card rounded-xl p-5 sticky top-28"
          >
            {renderFilterFields('desktop-filter')}
          </aside>
        )}

        <div className={sidebarOpen ? 'lg:col-span-9 space-y-6' : 'lg:col-span-12 space-y-6'}>
          {isSelectedBrandInquiryOnly && selectedBrandDef ? (
            <BrandInquiryNoticeCard
              brand={selectedBrandDef}
              onInquireBrand={triggerBrandInquiry}
              onSwitchToPublishedBrand={() => {
                if (defaultPublishedBrand) {
                  updateFilters((f) => ({ ...f, brand: defaultPublishedBrand.id }));
                } else {
                  updateFilters((f) => ({ ...f, brand: 'all' }));
                }
              }}
              publishedBrand={defaultPublishedBrand}
            />
          ) : paginated.items.length === 0 ? (
            <EmptyState
              title="محصولی با این فیلترها یافت نشد"
              description="جستجو یا فیلترهای ظرفیت، ابعاد و ساختار را تغییر دهید تا محصولات ثبت‌شده در کاتالوگ نمایش داده شوند."
              actionLabel="نمایش تمام محصولات کاتالوگ"
              onAction={() => updateFilters(() => DEFAULT_CATALOG_FILTERS)}
            />
          ) : (
            <>
              <div
                data-testid="catalog-grid"
                className={
                  viewMode === 'list'
                    ? 'space-y-4'
                    : sidebarOpen
                      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'
                      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                }
              >
                {paginated.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    viewMode={viewMode}
                    onViewDetails={(pid) => onNavigate('product', pid)}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>

              <Pagination
                currentPage={paginated.page}
                totalPages={paginated.totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        side="right"
        title="فیلترهای فنی کاتالوگ"
        subtitle="فیلتر بر اساس ظرفیت، ابعاد، ساختار و قالب"
        testId="mobile-filter-drawer"
      >
        <div className="space-y-5">
          {renderFilterFields('mobile-filter')}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(false)}
            className="w-full min-h-[42px] px-4 py-2 rounded-md bg-[#00D2F8] text-[#001325] text-xs font-bold"
          >
            نمایش {filteredProducts.length} محصول
          </button>
        </div>
      </Drawer>
    </div>
  );
};

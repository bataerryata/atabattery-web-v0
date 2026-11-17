import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  PhoneCall,
  RotateCcw,
  Ruler,
  Search,
} from 'lucide-react';
import {
  DIMENSION_PROFILES,
  VEHICLE_MAKES,
  VEHICLE_YEARS,
  ZIMA_CATALOG,
  type BatteryCategory,
  type BatteryProduct,
  type ProductBrand,
} from '../data/catalog';
import {
  DEFAULT_CATALOG_FILTERS,
  evaluateVehicleCompatibility,
  filterAndSortProducts,
  validateIranianMobile,
} from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import {
  AsaInquiryNoticeCard,
  BrandSelectorTabs,
  CapacityEnergyScale,
} from '../components/BrandMarks';
import { Breadcrumb, StepProgress } from '../components/ui';
import { EnergyPulse } from '../components/motion';
import type { AppRoute } from '../components/Navbar';

interface SelectorPageProps {
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onInquireAsa: () => void;
}

const SELECTOR_STEPS = [
  { id: 'brand-type', label: 'برند و رده کاربری', description: 'ZIMA / ASA · سواری / سنگین' },
  { id: 'vehicle', label: 'سازنده و مدل خودرو', description: 'یا جستجوی کد مدل' },
  { id: 'specs', label: 'ظرفیت یا ابعاد قالب', description: 'Ah و ابعاد (L×W×H)' },
  { id: 'result', label: 'تایید و استعلام فنی', description: 'نتیجه تطبیق کاتالوگ' },
];

export const SelectorPage: React.FC<SelectorPageProps> = ({
  onNavigate,
  onAddToCart,
  onInquireAsa,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<'all' | ProductBrand>('ZIMA');
  const [selectedCategory, setSelectedCategory] = useState<'all' | BatteryCategory>('all');
  const [selectedMakeId, setSelectedMakeId] = useState<string>(VEHICLE_MAKES[0].id);
  const [selectedModel, setSelectedModel] = useState<string>(VEHICLE_MAKES[0].models[0]);
  const [customVehicleText, setCustomVehicleText] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>(VEHICLE_YEARS[0]);
  const [manualCapacity, setManualCapacity] = useState<number | null>(null);
  const [manualDimensionsKey, setManualDimensionsKey] = useState<string | null>(null);
  const [quickSearch, setQuickSearch] = useState('');

  // Technical confirmation inquiry form state
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const activeMake = VEHICLE_MAKES.find((m) => m.id === selectedMakeId) ?? VEHICLE_MAKES[0];

  const activeStepIndex = useMemo(() => {
    if (inquirySubmitted) return 3;
    if (manualCapacity !== null || manualDimensionsKey !== null) return 2;
    if (customVehicleText.trim() !== '' || selectedMakeId !== VEHICLE_MAKES[0].id) return 1;
    return 0;
  }, [customVehicleText, inquirySubmitted, manualCapacity, manualDimensionsKey, selectedMakeId]);

  const handleMakeChange = (makeId: string) => {
    setSelectedMakeId(makeId);
    const makeObj = VEHICLE_MAKES.find((m) => m.id === makeId);
    if (makeObj && makeObj.models.length > 0) {
      setSelectedModel(makeObj.models[0]);
    }
    setManualCapacity(null);
  };

  const handleResetSelector = () => {
    setSelectedBrand('ZIMA');
    setSelectedCategory('all');
    setSelectedMakeId(VEHICLE_MAKES[0].id);
    setSelectedModel(VEHICLE_MAKES[0].models[0]);
    setCustomVehicleText('');
    setSelectedYear(VEHICLE_YEARS[0]);
    setManualCapacity(null);
    setManualDimensionsKey(null);
    setQuickSearch('');
  };

  const evaluation = useMemo(() => {
    const modelLabel = customVehicleText.trim() || selectedModel;
    return evaluateVehicleCompatibility(
      ZIMA_CATALOG,
      activeMake.nameFa,
      modelLabel,
      selectedYear,
      manualCapacity,
      selectedBrand,
      selectedCategory,
      manualDimensionsKey,
    );
  }, [
    activeMake.nameFa,
    customVehicleText,
    manualCapacity,
    manualDimensionsKey,
    selectedBrand,
    selectedCategory,
    selectedModel,
    selectedYear,
  ]);

  const searchMatches: BatteryProduct[] = useMemo(() => {
    if (!quickSearch.trim()) return [];
    return filterAndSortProducts(ZIMA_CATALOG, {
      ...DEFAULT_CATALOG_FILTERS,
      brand: selectedBrand,
      searchQuery: quickSearch,
    });
  }, [quickSearch, selectedBrand]);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim()) {
      setInquiryError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(inquiryPhone)) {
      setInquiryError('لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }
    setInquiryError('');
    setInquirySubmitted(true);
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
            انتخابگر هوشمند باتری خودرو (آتا باتری · زیما و آسا)
          </h1>
          <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
            برند تولیدی (ZIMA یا ASA)، نوع کاربری و مشخصات خودرو را انتخاب کنید یا مستقیماً از روی
            مقیاس ظرفیت آمپرساعت و ابعاد فیزیکی قالب اقدام نمایید.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetSelector}
          className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
          <span>بازنشانی انتخابگر</span>
        </button>
      </div>

      {/* Animated Energy Progress Stepper */}
      <StepProgress steps={SELECTOR_STEPS} currentIndex={activeStepIndex} />

      {/* Selected Vehicle & Filter Confirmation Bar */}
      <motion.div
        key={`${selectedBrand}-${activeMake.id}-${customVehicleText || selectedModel}-${selectedYear}-${manualCapacity ?? 'auto'}-${manualDimensionsKey ?? 'all'}`}
        initial={prefersReducedMotion ? false : { opacity: 0.65, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }
        }
        className="rounded-lg bg-[#001325] border border-[#00D2F8]/35 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 text-[#F2F6F8]">
          <EnergyPulse tone="cyan" size="sm" />
          <span className="text-[#8294A6]">انتخاب فعلی شما:</span>
          <span className="font-bold">
            {activeMake.nameFa} — {customVehicleText.trim() || selectedModel} ({selectedYear})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-[#00D2F8] font-spec" dir="ltr">
            Brand: {selectedBrand}
          </span>
          {manualCapacity !== null && (
            <span className="text-[#D4AF37] font-spec" dir="ltr">
              · {manualCapacity} Ah
            </span>
          )}
          {manualDimensionsKey && (
            <span className="text-[#00D2F8] font-spec" dir="ltr">
              · {manualDimensionsKey} mm
            </span>
          )}
        </div>
      </motion.div>

      {/* Brand & Product Category Bar */}
      <div className="ata-card rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="block text-xs font-bold text-[#00D2F8]">۱. انتخاب برند تولیدی</span>
          <BrandSelectorTabs
            selectedBrand={selectedBrand}
            onSelectBrand={(brand) => {
              setSelectedBrand(brand);
              if (brand === 'ASA') {
                setManualCapacity(null);
                setManualDimensionsKey(null);
              }
            }}
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-bold text-[#C4C6CD]">۲. نوع محصول (رده کاربری)</span>
          <div
            role="group"
            aria-label="فیلتر نوع محصول"
            className="inline-flex gap-1.5 p-1 rounded-lg bg-[#07111D] border border-[#202D3A]"
          >
            {(
              [
                { id: 'all', label: 'همه رده‌ها' },
                { id: 'automotive', label: 'سواری' },
                { id: 'heavy-duty', label: 'سنگین' },
              ] as { id: 'all' | BatteryCategory; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#00D2F8] text-[#001325]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guided Selector + Capacity Scale + Manual Dimensions + Quick Search */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 ata-card rounded-xl p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
              <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                1
              </span>
              <span>گام اول: انتخاب سازنده خودرو</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {VEHICLE_MAKES.map((make) => (
                <button
                  key={make.id}
                  type="button"
                  onClick={() => handleMakeChange(make.id)}
                  className={`min-h-[42px] px-3 py-2 rounded-md border text-xs font-semibold text-right transition-colors ${
                    selectedMakeId === make.id
                      ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                      : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                  }`}
                >
                  {make.nameFa}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#202D3A]">
            <label
              htmlFor="selector-model-select"
              className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2"
            >
              <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                2
              </span>
              <span>گام دوم: انتخاب مدل خودرو</span>
            </label>
            <select
              id="selector-model-select"
              value={selectedModel}
              onChange={(e) => {
                setSelectedModel(e.target.value);
                setManualCapacity(null);
              }}
              className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-sm text-[#F2F6F8] focus:outline-none"
            >
              {activeMake.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value="سایر مدل‌ها">مدل من در لیست نیست</option>
            </select>

            <div>
              <label htmlFor="custom-vehicle-input" className="block text-xs text-[#8294A6] mb-1">
                یا نام دقیق خودروی خود را بنویسید:
              </label>
              <input
                id="custom-vehicle-input"
                type="text"
                value={customVehicleText}
                onChange={(e) => setCustomVehicleText(e.target.value)}
                placeholder="مثال: جک S5 یا کامیون بنز آکسور"
                className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#202D3A]">
            <h2 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
              <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                3
              </span>
              <span>گام سوم: انتخاب سال ساخت</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {VEHICLE_YEARS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`min-h-[40px] px-3 py-2 rounded-md border text-xs font-medium text-right transition-colors ${
                    selectedYear === yr
                      ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                      : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Animated Capacity Scale + Manual Dimensions + Quick Search */}
        <div className="lg:col-span-5 space-y-6">
          <div className="ata-card rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#F2F6F8]">انتخاب دستی ظرفیت باتری (Ah)</h2>
              {manualCapacity !== null && (
                <button
                  type="button"
                  onClick={() => setManualCapacity(null)}
                  className="text-xs text-[#00D2F8] hover:underline"
                >
                  بازگشت به حالت خودرو
                </button>
              )}
            </div>
            <CapacityEnergyScale
              selectedCapacity={manualCapacity ?? 'all'}
              disabled={selectedBrand === 'ASA'}
              onSelectCapacity={(cap) => setManualCapacity(cap === 'all' ? null : cap)}
            />
          </div>

          {/* Manual Dimensions Picker */}
          <div className="ata-card rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="selector-dimensions-select"
                className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2"
              >
                <Ruler className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                <span>انتخاب بر اساس ابعاد فیزیکی قالب (اختیاری)</span>
              </label>
              {manualDimensionsKey && (
                <button
                  type="button"
                  onClick={() => setManualDimensionsKey(null)}
                  className="text-xs text-[#00D2F8] hover:underline"
                >
                  حذف ابعاد
                </button>
              )}
            </div>
            <select
              id="selector-dimensions-select"
              data-testid="selector-dimensions-select"
              disabled={selectedBrand === 'ASA'}
              value={manualDimensionsKey ?? ''}
              onChange={(e) => setManualDimensionsKey(e.target.value || null)}
              className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] disabled:opacity-50 focus:outline-none"
            >
              <option value="">همه ابعاد کاتالوگ (بدون محدودیت)</option>
              {DIMENSION_PROFILES.map((dim) => (
                <option key={dim.key} value={dim.key}>
                  {dim.dimensionsMm} — {dim.labelFa}
                </option>
              ))}
            </select>
          </div>

          <div className="ata-card rounded-xl p-6 space-y-4">
            <label htmlFor="selector-quick-search" className="block text-sm font-bold text-[#F2F6F8]">
              انتخاب سریع بر اساس کد مدل یا ظرفیت
            </label>
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#8294A6] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="selector-quick-search"
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="مثال: SMF57410 یا 150"
                className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md pr-10 pl-3 text-xs text-[#F2F6F8] focus:outline-none"
              />
            </div>

            {quickSearch.trim() !== '' && (
              <div className="space-y-2 pt-2">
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
                          {m.capacityAh} Ah · {m.cca} CCA · {m.construction}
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
      </div>

      {/* Step 4: Evaluation Result & Honest Confirmation */}
      <AnimatePresence mode="wait">
        {selectedBrand === 'ASA' ? (
          <motion.div
            key="asa-notice"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
            }
          >
            <AsaInquiryNoticeCard
              onInquireAsa={onInquireAsa}
              onSwitchToZima={() => setSelectedBrand('ZIMA')}
            />
          </motion.div>
        ) : (
          <motion.div
            key="zima-step4-results"
            data-testid="selector-step4-results"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
            }
            className="ata-card rounded-xl p-6 sm:p-8 space-y-6 border-[#D4AF37]/40"
          >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202D3A] pb-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <div>
                <span className="text-xs text-[#D4AF37] font-semibold block">
                  گام چهارم: وضعیت تطبیق فنی
                </span>
                <h2 className="text-lg font-bold text-[#F2F6F8]">{evaluation.statusLabelFa}</h2>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#D4AF37] bg-[#07111D] border border-[#D4AF37]/40 px-3 py-1.5 rounded">
              نیازمند استعلام و تایید فنی
            </span>
          </div>

          <p className="text-sm text-[#C4C6CD] leading-relaxed">{evaluation.explanationFa}</p>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
              <Car className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>مدل‌های رسمی ZIMA در این رده (جهت بررسی ابعاد و مشخصات):</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {evaluation.candidateProducts.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-[#07111D] border border-[#202D3A] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-spec font-bold text-[#00D2F8]" dir="ltr">
                        {item.modelCode}
                      </span>
                      <span className="font-spec text-[#F2F6F8]" dir="ltr">
                        {item.capacityAh} Ah
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#F2F6F8]">{item.nameFa}</h4>
                    <p className="text-[11px] text-[#8294A6] font-spec" dir="ltr">
                      {item.dimensions.length}×{item.dimensions.width}×{item.dimensions.height} mm ·{' '}
                      {item.holdDown} · Layout {item.terminalLayout}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#202D3A]">
                    <button
                      type="button"
                      aria-label={`جزئیات فنی ${item.shortTitleFa} (${item.modelCode})`}
                      onClick={() => onNavigate('product', item.id)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8]"
                    >
                      جزئیات فنی
                    </button>
                    <button
                      type="button"
                      aria-label={`افزودن ${item.shortTitleFa} (${item.modelCode}) به سبد`}
                      onClick={() => onAddToCart(item.id)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold"
                    >
                      افزودن به سبد
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Inquiry Form */}
          <div className="pt-6 border-t border-[#202D3A]">
            <h3 className="text-sm font-bold text-[#F2F6F8] mb-3 flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>ثبت درخواست استعلام سازگاری خودرو</span>
            </h3>

            {inquirySubmitted ? (
              <div className="p-4 rounded-lg bg-[#07111D] border border-[#00D2F8]/50 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>پیش‌نمایش درخواست استعلام فنی آماده شد (نسخه آزمایشی فرانت‌اند)</span>
                </div>
                <p className="text-[#C4C6CD]">
                  این نسخه به سرور متصل نیست و درخواست به شرکت ارسال نشده است. خلاصه اطلاعات:{' '}
                  <strong>{inquiryName}</strong> ·{' '}
                  <span className="font-spec" dir="ltr">
                    {inquiryPhone}
                  </span>{' '}
                  · خودرو: {activeMake.nameFa} — {customVehicleText.trim() || selectedModel} (
                  {selectedYear})
                </p>
                <button
                  type="button"
                  onClick={() => setInquirySubmitted(false)}
                  className="text-[#00D2F8] hover:underline font-semibold"
                >
                  ویرایش درخواست
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleInquirySubmit}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div>
                  <label htmlFor="selector-inq-name" className="block text-xs text-[#8294A6] mb-1">
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="selector-inq-name"
                    type="text"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="نام خود را وارد کنید"
                    className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="selector-inq-phone" className="block text-xs text-[#8294A6] mb-1">
                    شماره موبایل (مثال: 09143806550)
                  </label>
                  <input
                    id="selector-inq-phone"
                    type="tel"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="09123456789"
                    dir="ltr"
                    className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
                >
                  ثبت پیش‌نمایش استعلام فنی
                </button>
                <AnimatePresence>
                  {inquiryError && (
                    <motion.p
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: MOTION_DURATIONS.micro }}
                      className="sm:col-span-3 text-xs text-[#ffb4ab]"
                    >
                      {inquiryError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            )}
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

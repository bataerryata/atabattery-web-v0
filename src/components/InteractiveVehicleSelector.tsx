import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Bike,
  Car,
  CheckCircle2,
  PhoneCall,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ASSETS,
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  MOTORCYCLE_MAKES,
  OFFICIAL_CONTACT,
  UNAVAILABLE_LABEL,
  VEHICLE_MAKES,
  VEHICLE_YEARS,
  getBrandById,
  getBrandCodeSummary,
  getBrandProducts,
  getConstructionLabelFa,
  getDynamicCapacities,
  getDynamicCategories,
  getDynamicConstructions,
  getDynamicDimensionProfiles,
  getPublishedBrands,
  type BatteryCategory,
  type BatteryConstruction,
  type BrandDefinition,
  type ProductBrand,
} from '../data/catalog';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { validateIranianMobile } from '../utils/catalogLogic';
import {
  evaluateSelectorFlow,
  type SelectorInputMode,
  type VehicleCategoryType,
} from '../utils/vehicleSelectorLogic';
import {
  BrandInquiryNoticeCard,
  BrandSelectorTabs,
  CapacityEnergyScale,
} from './BrandMarks';
import type { AppRoute } from './Navbar';

interface InteractiveVehicleSelectorProps {
  onNavigate: (page: AppRoute, productId?: string) => void;
  onAddToCart: (productId: string) => void;
  onInquireAsa: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
  /** Default expanded vehicle type ('car' on dedicated SelectorPage, null on HomePage until selected) */
  initialVehicleType?: VehicleCategoryType | null;
  /** Visual variant to tune outer heading & link behavior cleanly */
  variant?: 'homepage' | 'page';
  /** Optional callback whenever active car step/state changes for SelectorPage stepper */
  onStepStateChange?: (stepIndex: number) => void;
}

export const InteractiveVehicleSelector: React.FC<InteractiveVehicleSelectorProps> = ({
  onNavigate,
  onAddToCart,
  onInquireAsa,
  onInquireBrand,
  initialVehicleType = null,
  variant = 'homepage',
  onStepStateChange,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const publishedBrands = useMemo(
    () => getPublishedBrands(BRAND_REGISTRY, CATALOG_PRODUCTS),
    [],
  );
  const primaryPublishedBrand = publishedBrands[0];
  const defaultBrand: 'all' | ProductBrand = primaryPublishedBrand?.id ?? 'all';

  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleCategoryType | null>(
    initialVehicleType,
  );
  const [hoveredCard, setHoveredCard] = useState<VehicleCategoryType | null>(null);
  const [inputMode, setInputMode] = useState<SelectorInputMode>('vehicle');

  const [carImgError, setCarImgError] = useState(false);
  const [motoImgError, setMotoImgError] = useState(false);

  // Car workflow state
  const [selectedBrand, setSelectedBrand] = useState<'all' | ProductBrand>(defaultBrand);
  const [carCategoryFilter, setCarCategoryFilter] = useState<'all' | BatteryCategory>('automotive');
  const [selectedCarMakeId, setSelectedCarMakeId] = useState<string>(VEHICLE_MAKES[0].id);
  const [selectedCarModel, setSelectedCarModel] = useState<string>(VEHICLE_MAKES[0].models[0]);
  const [customCarModelText, setCustomCarModelText] = useState('');

  // Motorcycle workflow state
  const [selectedMotoMakeId, setSelectedMotoMakeId] = useState<string>(MOTORCYCLE_MAKES[0].id);
  const [selectedMotoModel, setSelectedMotoModel] = useState<string>(MOTORCYCLE_MAKES[0].models[0]);
  const [customMotoModelText, setCustomMotoModelText] = useState('');

  // Shared year + manual specifications
  const [selectedYear, setSelectedYear] = useState<string>(VEHICLE_YEARS[0]);
  const [manualCapacity, setManualCapacity] = useState<number | null>(null);
  const [manualDimensionsKey, setManualDimensionsKey] = useState<string | null>(null);
  const [manualConstruction, setManualConstruction] = useState<'all' | BatteryConstruction>('all');

  // Inquiry confirmation preview form
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const activeCarMake =
    VEHICLE_MAKES.find((m) => m.id === selectedCarMakeId) ?? VEHICLE_MAKES[0];
  const activeMotoMake =
    MOTORCYCLE_MAKES.find((m) => m.id === selectedMotoMakeId) ?? MOTORCYCLE_MAKES[0];

  const activeBrandDef =
    selectedBrand === 'all' ? undefined : getBrandById(selectedBrand, BRAND_REGISTRY);
  const activeBrandProducts = useMemo(
    () => getBrandProducts(selectedBrand, CATALOG_PRODUCTS),
    [selectedBrand],
  );
  const isBrandInquiryOnly =
    selectedBrand !== 'all' &&
    ((activeBrandDef && activeBrandDef.publicationStatus !== 'published') ||
      activeBrandProducts.length === 0);

  const notifyStep = (step: number) => {
    if (onStepStateChange) onStepStateChange(step);
  };

  const relevantDimensions = useMemo(
    () =>
      getDynamicDimensionProfiles(
        CATALOG_PRODUCTS,
        isBrandInquiryOnly ? 'all' : selectedBrand,
        carCategoryFilter,
      ),
    [carCategoryFilter, isBrandInquiryOnly, selectedBrand],
  );

  const relevantCapacities = useMemo(
    () =>
      getDynamicCapacities(
        CATALOG_PRODUCTS,
        isBrandInquiryOnly ? 'all' : selectedBrand,
        carCategoryFilter,
      ),
    [carCategoryFilter, isBrandInquiryOnly, selectedBrand],
  );

  const dynamicCarCategories = useMemo(
    () => getDynamicCategories(CATALOG_PRODUCTS, isBrandInquiryOnly ? 'all' : selectedBrand),
    [isBrandInquiryOnly, selectedBrand],
  );

  const relevantConstructions = useMemo(
    () =>
      getDynamicConstructions(
        CATALOG_PRODUCTS,
        isBrandInquiryOnly ? 'all' : selectedBrand,
        carCategoryFilter,
      ),
    [carCategoryFilter, isBrandInquiryOnly, selectedBrand],
  );

  const hasPublishedMotoCatalog = useMemo(
    () =>
      CATALOG_PRODUCTS.some(
        (p) =>
          p.category === 'motorcycle' &&
          publishedBrands.some((b) => b.id === p.brand) &&
          (selectedBrand === 'all' || p.brand === selectedBrand),
      ),
    [publishedBrands, selectedBrand],
  );

  const handleCarCategoryChange = (nextCategory: 'all' | BatteryCategory) => {
    setCarCategoryFilter(nextCategory);
    const validDims = getDynamicDimensionProfiles(
      CATALOG_PRODUCTS,
      isBrandInquiryOnly ? 'all' : selectedBrand,
      nextCategory,
    );
    if (manualDimensionsKey && !validDims.some((d) => d.key === manualDimensionsKey)) {
      setManualDimensionsKey(null);
    }
    const validCaps = getDynamicCapacities(
      CATALOG_PRODUCTS,
      isBrandInquiryOnly ? 'all' : selectedBrand,
      nextCategory,
    );
    if (manualCapacity !== null && !validCaps.includes(manualCapacity)) {
      setManualCapacity(null);
    }
    setInquirySubmitted(false);
  };

  const handleSelectVehicleCard = (type: VehicleCategoryType) => {
    const isSwitchingType = selectedVehicleType !== type;
    setSelectedVehicleType(type);
    setInputMode('vehicle');
    if (isSwitchingType) {
      setManualCapacity(null);
      setManualDimensionsKey(null);
      setManualConstruction('all');
    }
    setInquirySubmitted(false);
    setInquiryError('');
    if (type === 'car' && carCategoryFilter === 'heavy-duty' && activeCarMake.categoryHint === 'automotive') {
      handleCarCategoryChange('automotive');
    }
    notifyStep(1);
  };

  const handleCarMakeChange = (makeId: string) => {
    setSelectedCarMakeId(makeId);
    const makeObj = VEHICLE_MAKES.find((m) => m.id === makeId);
    if (makeObj) {
      setSelectedCarModel(makeObj.models[0] ?? 'سایر مدل‌ها');
      handleCarCategoryChange(makeObj.categoryHint);
    } else {
      setInquirySubmitted(false);
    }
    notifyStep(1);
  };

  const handleMotoMakeChange = (makeId: string) => {
    setSelectedMotoMakeId(makeId);
    const makeObj = MOTORCYCLE_MAKES.find((m) => m.id === makeId);
    if (makeObj) {
      setSelectedMotoModel(makeObj.models[0] ?? 'سایر مدل‌ها');
    }
    setInquirySubmitted(false);
    notifyStep(1);
  };

  const handleReset = () => {
    setInputMode('vehicle');
    setSelectedBrand(defaultBrand);
    setCarCategoryFilter('automotive');
    setSelectedCarMakeId(VEHICLE_MAKES[0].id);
    setSelectedCarModel(VEHICLE_MAKES[0].models[0]);
    setCustomCarModelText('');
    setSelectedMotoMakeId(MOTORCYCLE_MAKES[0].id);
    setSelectedMotoModel(MOTORCYCLE_MAKES[0].models[0]);
    setCustomMotoModelText('');
    setSelectedYear(VEHICLE_YEARS[0]);
    setManualCapacity(null);
    setManualDimensionsKey(null);
    setManualConstruction('all');
    setInquirySubmitted(false);
    setInquiryError('');
    notifyStep(0);
  };

  const effectiveVehicleType: VehicleCategoryType = selectedVehicleType ?? 'car';
  const activeMakeName =
    effectiveVehicleType === 'motorcycle' ? activeMotoMake.nameFa : activeCarMake.nameFa;
  const activeModelName =
    effectiveVehicleType === 'motorcycle'
      ? customMotoModelText.trim() || selectedMotoModel
      : customCarModelText.trim() || selectedCarModel;

  const evaluation = useMemo(
    () =>
      evaluateSelectorFlow(
        CATALOG_PRODUCTS,
        {
          vehicleType: effectiveVehicleType,
          inputMode,
          brandFilter: selectedBrand,
          makeName: activeMakeName,
          modelName: activeModelName,
          yearLabel: selectedYear,
          carCategoryFilter,
          manualCapacityAh: manualCapacity,
          manualDimensionsKey,
          manualConstruction,
        },
        BRAND_REGISTRY,
      ),
    [
      activeMakeName,
      activeModelName,
      carCategoryFilter,
      effectiveVehicleType,
      inputMode,
      manualCapacity,
      manualConstruction,
      manualDimensionsKey,
      selectedBrand,
      selectedYear,
    ],
  );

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
    notifyStep(3);
  };

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 260, damping: 26, mass: 0.9 };

  return (
    <div className="space-y-8" data-testid="interactive-vehicle-selector">
      {/* Header Strip */}
      {variant === 'homepage' && (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D2F8]">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>انتخابگر تعاملی باتری بر اساس نوع وسیله نقلیه یا مشخصات فنی</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8] text-balance">
              نوع وسیله نقلیه خود را انتخاب کنید
            </h2>
            <p className="text-sm text-[#C4C6CD] max-w-2xl leading-relaxed">
              بین مسیر <strong className="text-[#F2F6F8]">خودرو سواری</strong> و{' '}
              <strong className="text-[#F2F6F8]">موتورسیکلت</strong> انتخاب کنید تا مراحل بررسی
              مدل، سال ساخت، انتخاب دستی آمپراژ/ابعاد و مدل‌های رسمی برندهای{' '}
              {getBrandCodeSummary(BRAND_REGISTRY)} نمایش داده شود.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('selector')}
            className="min-h-[40px] px-4 py-2 rounded-md bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-2 self-start lg:self-auto transition-colors"
          >
            <span>صفحه اختصاصی انتخابگر</span>
            <ArrowLeft className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* PART 2: Two Independent Large Interactive Vehicle Panels (Side-by-Side Desktop, Stacked Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* OPTION A — CAR BATTERY */}
        {(() => {
          const isSelected = selectedVehicleType === 'car';
          const isLit = isSelected || hoveredCard === 'car';
          return (
            <motion.button
              type="button"
              data-testid="vehicle-option-car"
              aria-pressed={isSelected}
              onClick={() => handleSelectVehicleCard('car')}
              onMouseEnter={() => setHoveredCard('car')}
              onMouseLeave={() => setHoveredCard((c) => (c === 'car' ? null : c))}
              onFocus={() => setHoveredCard('car')}
              onBlur={() => setHoveredCard((c) => (c === 'car' ? null : c))}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
              transition={springTransition}
              className={`group relative w-full text-right rounded-2xl overflow-hidden bg-[#030B14] border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                isSelected
                  ? 'border-[#00D2F8] shadow-[0_0_45px_rgba(0,210,248,0.22)]'
                  : 'border-[#202D3A] hover:border-[#00D2F8]/70 shadow-[0_18px_40px_rgba(0,0,0,0.55)]'
              }`}
            >
              {/* Soft Illuminated Selection Frame + Corner Brackets */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-2 z-20 rounded-xl border transition-opacity duration-300 ${
                  isLit ? 'opacity-100 border-[#00D2F8]/45' : 'opacity-0 border-transparent'
                }`}
              />

              {/* Independent Passenger Car Studio Visual */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#02070E]">
                {!carImgError ? (
                  <img
                    src={ASSETS.selectorCar}
                    alt="خودروی سواری مشکی در استودیوی آتا باتری برای انتخاب باتری خودرو"
                    referrerPolicy="no-referrer"
                    onError={() => setCarImgError(true)}
                    className={`h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      prefersReducedMotion
                        ? ''
                        : isLit
                          ? 'scale-[1.055] -translate-x-1.5 brightness-110'
                          : 'scale-100 brightness-90'
                    }`}
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#001325] to-[#07111D] p-6">
                    <Car className="h-12 w-12 text-[#00D2F8]" aria-hidden="true" />
                    <span className="mt-2 text-xs text-[#C4C6CD]">باتری خودرو سواری</span>
                  </div>
                )}

                {/* Activated Cyan Halo + Subtle Aerodynamic Light Trails (Desktop Only) */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isLit ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'radial-gradient(ellipse at 70% 55%, rgba(0, 210, 248, 0.22) 0%, rgba(0, 210, 248, 0.05) 45%, transparent 72%)',
                  }}
                />
                {!prefersReducedMotion && (
                  <svg
                    viewBox="0 0 640 400"
                    aria-hidden="true"
                    className={`hidden sm:block pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-300 ${
                      isLit ? 'opacity-90' : 'opacity-0'
                    }`}
                  >
                    <path
                      d="M40 285 Q 240 250, 560 225"
                      fill="none"
                      stroke="#00D2F8"
                      strokeWidth="1.6"
                      strokeOpacity="0.65"
                      className={isLit ? 'ata-energy-flow' : ''}
                    />
                    <path
                      d="M80 318 Q 290 295, 595 270"
                      fill="none"
                      stroke="#D4AF37"
                      strokeWidth="1.2"
                      strokeOpacity="0.5"
                      className={isLit ? 'ata-energy-flow' : ''}
                    />
                  </svg>
                )}

                {/* Measured Dark Bottom Scrim for WCAG AA Legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030B14] via-[#030B14]/45 to-transparent"
                />
              </div>

              {/* Card Editorial Caption + Action Prompt */}
              <div className="relative z-10 p-5 sm:p-6 flex items-end justify-between gap-4 -mt-10 sm:-mt-12">
                <div className="space-y-1">
                  <div className="text-[11px] font-spec tracking-wider text-[#00D2F8]" dir="ltr">
                    OPTION A · PASSENGER CAR
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#F2F6F8] flex items-center gap-2">
                    <Car className="h-5 w-5 text-[#00D2F8] shrink-0" aria-hidden="true" />
                    <span>باتری خودرو سواری</span>
                  </h3>
                  <p className="text-xs text-[#C4C6CD] leading-relaxed">
                    انتخاب بر اساس سازنده، مدل و سال یا فیلتر دستی آمپراژ و ابعاد در کاتالوگ رسمی
                  </p>
                </div>

                <span
                  className={`shrink-0 min-h-[38px] px-3.5 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-[#00D2F8] text-[#001325]'
                      : 'bg-[#001325]/90 border border-[#202D3A] group-hover:border-[#00D2F8] text-[#F2F6F8]'
                  }`}
                >
                  <span>{isSelected ? 'انتخاب‌شده' : 'انتخاب خودرو'}</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </motion.button>
          );
        })()}

        {/* OPTION B — MOTORCYCLE BATTERY */}
        {(() => {
          const isSelected = selectedVehicleType === 'motorcycle';
          const isLit = isSelected || hoveredCard === 'motorcycle';
          return (
            <motion.button
              type="button"
              data-testid="vehicle-option-motorcycle"
              aria-pressed={isSelected}
              onClick={() => handleSelectVehicleCard('motorcycle')}
              onMouseEnter={() => setHoveredCard('motorcycle')}
              onMouseLeave={() => setHoveredCard((c) => (c === 'motorcycle' ? null : c))}
              onFocus={() => setHoveredCard('motorcycle')}
              onBlur={() => setHoveredCard((c) => (c === 'motorcycle' ? null : c))}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
              transition={springTransition}
              className={`group relative w-full text-right rounded-2xl overflow-hidden bg-[#030B14] border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                isSelected
                  ? 'border-[#00D2F8] shadow-[0_0_45px_rgba(0,210,248,0.22)]'
                  : 'border-[#202D3A] hover:border-[#00D2F8]/70 shadow-[0_18px_40px_rgba(0,0,0,0.55)]'
              }`}
            >
              {/* Soft Illuminated Selection Frame */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-2 z-20 rounded-xl border transition-opacity duration-300 ${
                  isLit ? 'opacity-100 border-[#00D2F8]/45' : 'opacity-0 border-transparent'
                }`}
              />

              {/* Independent Motorcycle Studio Visual */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#02070E]">
                {!motoImgError ? (
                  <img
                    src={ASSETS.selectorMotorcycle}
                    alt="موتورسیکلت اسپرت مشکی در استودیوی آتا باتری برای انتخاب باتری موتورسیکلت"
                    referrerPolicy="no-referrer"
                    onError={() => setMotoImgError(true)}
                    className={`h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      prefersReducedMotion
                        ? ''
                        : isLit
                          ? 'scale-[1.055] translate-x-1.5 brightness-110'
                          : 'scale-100 brightness-90'
                    }`}
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#001325] to-[#07111D] p-6">
                    <Bike className="h-12 w-12 text-[#00D2F8]" aria-hidden="true" />
                    <span className="mt-2 text-xs text-[#C4C6CD]">باتری موتورسیکلت</span>
                  </div>
                )}

                {/* Activated Cyan Energy Halo + Independent Motorcycle Energy Trails */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isLit ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'radial-gradient(ellipse at 38% 52%, rgba(0, 210, 248, 0.22) 0%, rgba(212, 175, 55, 0.06) 46%, transparent 74%)',
                  }}
                />
                {!prefersReducedMotion && (
                  <svg
                    viewBox="0 0 640 400"
                    aria-hidden="true"
                    className={`hidden sm:block pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-300 ${
                      isLit ? 'opacity-90' : 'opacity-0'
                    }`}
                  >
                    <path
                      d="M580 265 Q 380 230, 110 215"
                      fill="none"
                      stroke="#00D2F8"
                      strokeWidth="1.6"
                      strokeOpacity="0.7"
                      className={isLit ? 'ata-energy-flow' : ''}
                    />
                    <path
                      d="M540 315 Q 340 295, 130 285"
                      fill="none"
                      stroke="#D4AF37"
                      strokeWidth="1.2"
                      strokeOpacity="0.52"
                      className={isLit ? 'ata-energy-flow' : ''}
                    />
                  </svg>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030B14] via-[#030B14]/45 to-transparent"
                />
              </div>

              <div className="relative z-10 p-5 sm:p-6 flex items-end justify-between gap-4 -mt-10 sm:-mt-12">
                <div className="space-y-1">
                  <div className="text-[11px] font-spec tracking-wider text-[#D4AF37]" dir="ltr">
                    OPTION B · MOTORCYCLE
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#F2F6F8] flex items-center gap-2">
                    <Bike className="h-5 w-5 text-[#00D2F8] shrink-0" aria-hidden="true" />
                    <span>باتری موتورسیکلت</span>
                  </h3>
                  <p className="text-xs text-[#C4C6CD] leading-relaxed">
                    ثبت برند، مدل و سال ساخت موتورسیکلت و استعلام تخصصی سازگاری از واحد فروش
                  </p>
                </div>

                <span
                  className={`shrink-0 min-h-[38px] px-3.5 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-[#00D2F8] text-[#001325]'
                      : 'bg-[#001325]/90 border border-[#202D3A] group-hover:border-[#00D2F8] text-[#F2F6F8]'
                  }`}
                >
                  <span>{isSelected ? 'انتخاب‌شده' : 'انتخاب موتور'}</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </motion.button>
          );
        })()}
      </div>

      {/* PART 3: Smooth Transition Revealing Vehicle or Manual Workflow */}
      <AnimatePresence mode="wait">
        {selectedVehicleType !== null && (
          <motion.div
            key={selectedVehicleType}
            data-testid="vehicle-workflow-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={springTransition}
            className="ata-card rounded-2xl p-5 sm:p-8 border-[#00D2F8]/35 space-y-6"
          >
            {/* Workflow Top Control Bar: Vehicle vs Manual Mode Switcher */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#202D3A] pb-5">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#00D2F8]">
                  {selectedVehicleType === 'car'
                    ? 'مسیر انتخاب باتری خودرو (سواری و سنگین)'
                    : 'مسیر انتخاب باتری موتورسیکلت'}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#F2F6F8]">
                  {selectedVehicleType === 'car'
                    ? 'تطبیق خودرو یا انتخاب دستی آمپراژ، ابعاد و نوع ساختار'
                    : 'انتخاب مشخصات موتورسیکلت و ثبت استعلام فنی'}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Vehicle Selection vs Manual Selection Toggle */}
                <div
                  role="tablist"
                  aria-label="روش انتخاب باتری"
                  className="inline-flex p-1 rounded-lg bg-[#07111D] border border-[#202D3A] gap-1"
                >
                  <button
                    type="button"
                    role="tab"
                    data-testid="workflow-mode-vehicle"
                    aria-selected={inputMode === 'vehicle'}
                    onClick={() => setInputMode('vehicle')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      inputMode === 'vehicle'
                        ? 'bg-[#00D2F8] text-[#001325]'
                        : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                    }`}
                  >
                    بر اساس وسیله نقلیه
                  </button>
                  <button
                    type="button"
                    role="tab"
                    data-testid="workflow-mode-manual"
                    aria-selected={inputMode === 'manual'}
                    onClick={() => setInputMode('manual')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      inputMode === 'manual'
                        ? 'bg-[#00D2F8] text-[#001325]'
                        : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                    }`}
                  >
                    انتخاب دستی مشخصات
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[38px] px-3 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#C4C6CD] hover:text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
                  <span>بازنشانی</span>
                </button>
              </div>
            </div>

            {/* Brand & Category Strip driven dynamically by BRAND_REGISTRY */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#07111D]/80 border border-[#202D3A] rounded-xl p-4">
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#00D2F8]">
                  برند قابل عرضه در آتا باتری
                </span>
                <BrandSelectorTabs
                  selectedBrand={selectedBrand}
                  onSelectBrand={(brand) => {
                    setSelectedBrand(brand);
                    const def = brand === 'all' ? undefined : getBrandById(brand, BRAND_REGISTRY);
                    const brandSkus = getBrandProducts(brand, CATALOG_PRODUCTS);
                    const hasSkus =
                      brand === 'all' ||
                      (def?.publicationStatus === 'published' && brandSkus.length > 0);
                    if (!hasSkus) {
                      setManualCapacity(null);
                      setManualDimensionsKey(null);
                      setManualConstruction('all');
                      return;
                    }
                    const nextCats = getDynamicCategories(CATALOG_PRODUCTS, brand);
                    const nextCategory =
                      carCategoryFilter !== 'all' &&
                      !nextCats.some((c) => c.id === carCategoryFilter)
                        ? (nextCats[0]?.id ?? 'all')
                        : carCategoryFilter;
                    setCarCategoryFilter(nextCategory);
                    const validCaps = getDynamicCapacities(CATALOG_PRODUCTS, brand, nextCategory);
                    if (manualCapacity !== null && !validCaps.includes(manualCapacity)) {
                      setManualCapacity(null);
                    }
                    const validDims = getDynamicDimensionProfiles(
                      CATALOG_PRODUCTS,
                      brand,
                      nextCategory,
                    );
                    if (
                      manualDimensionsKey &&
                      !validDims.some((d) => d.key === manualDimensionsKey)
                    ) {
                      setManualDimensionsKey(null);
                    }
                    const validCons = getDynamicConstructions(
                      CATALOG_PRODUCTS,
                      brand,
                      nextCategory,
                    );
                    if (manualConstruction !== 'all' && !validCons.includes(manualConstruction)) {
                      setManualConstruction('all');
                    }
                  }}
                />
              </div>

              {selectedVehicleType === 'car' && (
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-[#C4C6CD]">
                    رده کاربری در کاتالوگ
                  </span>
                  <div
                    role="group"
                    aria-label="فیلتر رده کاربری خودرو"
                    className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#030B14] border border-[#202D3A]"
                  >
                    {[
                      ...dynamicCarCategories.map((cat) => ({
                        id: cat.id as BatteryCategory | 'all',
                        label: cat.rangeHintFa
                          ? `${cat.shortLabelFa} (${cat.rangeHintFa})`
                          : cat.labelFa,
                      })),
                      { id: 'all' as const, label: 'همه مدل‌ها' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCarCategoryChange(cat.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                          carCategoryFilter === cat.id
                            ? 'bg-[#00D2F8] text-[#001325]'
                            : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Guided Selection Form Body */}
            <AnimatePresence mode="wait">
              {selectedVehicleType === 'car' && inputMode === 'vehicle' && (
                <motion.div
                  key="car-vehicle-inputs"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  {/* Step 1: Manufacturer */}
                  <div className="lg:col-span-5 space-y-3">
                    <h4 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        1
                      </span>
                      <span>سازنده خودرو</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      {VEHICLE_MAKES.map((make) => (
                        <button
                          key={make.id}
                          type="button"
                          onClick={() => handleCarMakeChange(make.id)}
                          className={`min-h-[42px] px-3 py-2 rounded-md border text-xs font-semibold text-right transition-colors ${
                            selectedCarMakeId === make.id
                              ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                              : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                          }`}
                        >
                          {make.nameFa}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2: Model */}
                  <div className="lg:col-span-4 space-y-3">
                    <label
                      htmlFor="interactive-car-model"
                      className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2"
                    >
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        2
                      </span>
                      <span>مدل خودرو</span>
                    </label>
                    <select
                      id="interactive-car-model"
                      value={selectedCarModel}
                      onChange={(e) => {
                        setSelectedCarModel(e.target.value);
                        notifyStep(1);
                      }}
                      className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-sm text-[#F2F6F8] focus:outline-none"
                    >
                      {activeCarMake.models.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="سایر مدل‌ها">مدل من در لیست نیست</option>
                    </select>

                    <div>
                      <label htmlFor="interactive-car-custom" className="block text-xs text-[#8294A6] mb-1">
                        یا نام دقیق خودرو را وارد کنید:
                      </label>
                      <input
                        id="interactive-car-custom"
                        type="text"
                        value={customCarModelText}
                        onChange={(e) => setCustomCarModelText(e.target.value)}
                        placeholder="مثال: جک S5 یا دنا پلاس توربو"
                        className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 3: Year */}
                  <div className="lg:col-span-3 space-y-3">
                    <h4 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        3
                      </span>
                      <span>سال ساخت</span>
                    </h4>
                    <div className="space-y-2">
                      {VEHICLE_YEARS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => {
                            setSelectedYear(yr);
                            notifyStep(2);
                          }}
                          className={`w-full min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-medium text-right transition-colors ${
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
                </motion.div>
              )}

              {selectedVehicleType === 'car' && inputMode === 'manual' && (
                <motion.div
                  key="car-manual-inputs"
                  data-testid="car-manual-inputs"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  {/* Manual Amperage */}
                  <div className="lg:col-span-6 bg-[#07111D]/80 border border-[#202D3A] rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#F2F6F8]">۱. آمپراژ باتری (Ah)</h4>
                      {manualCapacity !== null && (
                        <button
                          type="button"
                          onClick={() => setManualCapacity(null)}
                          className="text-xs text-[#00D2F8] hover:underline"
                        >
                          نمایش همه ظرفیت‌ها
                        </button>
                      )}
                    </div>
                    <CapacityEnergyScale
                      selectedCapacity={manualCapacity ?? 'all'}
                      disabled={isBrandInquiryOnly}
                      capacities={relevantCapacities}
                      onSelectCapacity={(cap) => {
                        setManualCapacity(cap === 'all' ? null : cap);
                        notifyStep(2);
                      }}
                    />
                  </div>

                  {/* Manual Dimensions + Verified Construction Type */}
                  <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                    <div className="bg-[#07111D]/80 border border-[#202D3A] rounded-xl p-5 space-y-2.5">
                      <label
                        htmlFor="selector-dimensions-select"
                        className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2"
                      >
                        <Ruler className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                        <span>۲. ابعاد فیزیکی قالب (L×W×H)</span>
                      </label>
                      <select
                        id="selector-dimensions-select"
                        data-testid="selector-dimensions-select"
                        disabled={isBrandInquiryOnly}
                        value={manualDimensionsKey ?? ''}
                        onChange={(e) => {
                          setManualDimensionsKey(e.target.value || null);
                          notifyStep(2);
                        }}
                        className="w-full h-11 bg-[#030B14] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] disabled:opacity-50 focus:outline-none"
                      >
                        <option value="">همه ابعاد رده انتخاب‌شده (بدون محدودیت)</option>
                        {relevantDimensions.map((dim) => (
                          <option key={dim.key} value={dim.key}>
                            {dim.dimensionsMm} — {dim.labelFa}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-[#07111D]/80 border border-[#202D3A] rounded-xl p-5 space-y-2.5">
                      <span className="block text-sm font-bold text-[#F2F6F8]">
                        ۳. نوع ساختار تاییدشده در کاتالوگ
                      </span>
                      <div
                        role="group"
                        aria-label="نوع ساختار باتری"
                        className="flex flex-wrap gap-2"
                      >
                        {[
                          { id: 'all' as const, label: 'همه انواع' },
                          ...relevantConstructions.map((cons) => ({
                            id: cons,
                            label: getConstructionLabelFa(cons),
                          })),
                        ].map((typeOpt) => (
                          <button
                            key={typeOpt.id}
                            type="button"
                            disabled={isBrandInquiryOnly}
                            onClick={() => setManualConstruction(typeOpt.id)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors disabled:opacity-50 ${
                              manualConstruction === typeOpt.id
                                ? 'bg-[#00D2F8] border-[#00D2F8] text-[#001325]'
                                : 'bg-[#030B14] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                            }`}
                          >
                            {typeOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {selectedVehicleType === 'motorcycle' && inputMode === 'vehicle' && (
                <motion.div
                  key="moto-vehicle-inputs"
                  data-testid="moto-vehicle-inputs"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  {/* Step 1: Motorcycle Make */}
                  <div className="lg:col-span-5 space-y-3">
                    <h4 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        1
                      </span>
                      <span>سازنده موتورسیکلت</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      {MOTORCYCLE_MAKES.map((make) => (
                        <button
                          key={make.id}
                          type="button"
                          onClick={() => handleMotoMakeChange(make.id)}
                          className={`min-h-[42px] px-3 py-2 rounded-md border text-xs font-semibold text-right transition-colors ${
                            selectedMotoMakeId === make.id
                              ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                              : 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD] hover:text-[#F2F6F8]'
                          }`}
                        >
                          {make.nameFa}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2: Motorcycle Model */}
                  <div className="lg:col-span-4 space-y-3">
                    <label
                      htmlFor="interactive-moto-model"
                      className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2"
                    >
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        2
                      </span>
                      <span>مدل موتورسیکلت</span>
                    </label>
                    <select
                      id="interactive-moto-model"
                      value={selectedMotoModel}
                      onChange={(e) => {
                        setSelectedMotoModel(e.target.value);
                        notifyStep(1);
                      }}
                      className="w-full h-11 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-sm text-[#F2F6F8] focus:outline-none"
                    >
                      {activeMotoMake.models.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="سایر مدل‌ها">مدل من در لیست نیست</option>
                    </select>

                    <div>
                      <label htmlFor="interactive-moto-custom" className="block text-xs text-[#8294A6] mb-1">
                        یا نام دقیق موتورسیکلت را بنویسید:
                      </label>
                      <input
                        id="interactive-moto-custom"
                        type="text"
                        value={customMotoModelText}
                        onChange={(e) => setCustomMotoModelText(e.target.value)}
                        placeholder="مثال: کلیک ۱۵۰ یا ان‌مکس ۱۵۵"
                        className="w-full h-10 bg-[#07111D] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] placeholder:text-[#8294A6]/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Step 3: Motorcycle Year */}
                  <div className="lg:col-span-3 space-y-3">
                    <h4 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
                      <span className="font-spec inline-flex h-6 w-6 items-center justify-center rounded bg-[#00D2F8] text-[#001325] text-xs font-bold">
                        3
                      </span>
                      <span>سال ساخت</span>
                    </h4>
                    <div className="space-y-2">
                      {VEHICLE_YEARS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setSelectedYear(yr)}
                          className={`w-full min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-medium text-right transition-colors ${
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
                </motion.div>
              )}

              {selectedVehicleType === 'motorcycle' &&
                inputMode === 'manual' &&
                !hasPublishedMotoCatalog && (
                  <motion.div
                    key="moto-manual-inputs"
                    data-testid="moto-manual-inputs"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }}
                    className="bg-[#07111D]/85 border border-[#D4AF37]/35 rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#D4AF37]">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>انتخاب دستی مشخصات باتری موتورسیکلت — دیتاشیت در انتظار بارگذاری</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                      در{' '}
                      <strong className="text-[#F2F6F8]">{OFFICIAL_CONTACT.businessBrandFa}</strong>،
                      باتری‌های راه‌انداز موتورسیکلت از طریق واحد فروش قابل استعلام و عرضه هستند؛
                      اما جدول ظرفیت‌های اختصاصی موتورسیکلت (Ah)، ابعاد دقیق قاب و چیدمان قطب هنوز
                      در این سامانه ثبت نشده است. بنابراین مقادیر فرضی نمایش داده نمی‌شود و استعلام
                      از طریق فرم زیر انجام می‌گیرد.
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() => setInputMode('vehicle')}
                        className="min-h-[38px] px-4 py-1.5 rounded-md bg-[#030B14] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#00D2F8] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Bike className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>بازگشت به انتخاب سازنده و مدل موتورسیکلت</span>
                      </button>
                    </div>
                  </motion.div>
                )}

              {selectedVehicleType === 'motorcycle' &&
                inputMode === 'manual' &&
                hasPublishedMotoCatalog && (
                  <motion.div
                    key="moto-manual-published-inputs"
                    data-testid="moto-manual-inputs"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }}
                    className="bg-[#07111D]/80 border border-[#202D3A] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#F2F6F8]">
                        آمپراژ باتری موتورسیکلت (Ah)
                      </h4>
                      {manualCapacity !== null && (
                        <button
                          type="button"
                          onClick={() => setManualCapacity(null)}
                          className="text-xs text-[#00D2F8] hover:underline"
                        >
                          نمایش همه ظرفیت‌ها
                        </button>
                      )}
                    </div>
                    <CapacityEnergyScale
                      selectedCapacity={manualCapacity ?? 'all'}
                      capacities={getDynamicCapacities(
                        CATALOG_PRODUCTS,
                        selectedBrand,
                        'motorcycle',
                      )}
                      onSelectCapacity={(cap) => {
                        setManualCapacity(cap === 'all' ? null : cap);
                        notifyStep(2);
                      }}
                    />
                  </motion.div>
                )}
            </AnimatePresence>

            {/* Step 4: Verified Output / Candidate Products & Honest Fitment Inquiry */}
            <div
              data-testid="selector-step4-results"
              className="rounded-xl bg-[#07111D] border border-[#D4AF37]/35 p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202D3A] pb-4">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-xs text-[#D4AF37] font-semibold block">
                      گام ۴: وضعیت تطبیق و پیشنهادهای رسمی
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-[#F2F6F8]">
                      {evaluation.statusLabelFa}
                    </h4>
                  </div>
                </div>

                <span className="text-xs font-semibold text-[#D4AF37]">
                  تطبیق نهایی نیازمند تایید کارشناس
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                {evaluation.explanationFa}
              </p>

              {/* Non-published / Inquiry-only Brand Notice Card */}
              {selectedVehicleType === 'car' && isBrandInquiryOnly && activeBrandDef && (
                <BrandInquiryNoticeCard
                  brand={activeBrandDef}
                  onInquireBrand={(b) =>
                    onInquireBrand
                      ? onInquireBrand(b)
                      : onInquireAsa()
                  }
                  onSwitchToPublishedBrand={
                    primaryPublishedBrand
                      ? () => setSelectedBrand(primaryPublishedBrand.id)
                      : undefined
                  }
                  publishedBrand={primaryPublishedBrand}
                />
              )}

              {/* Verified Candidate Models */}
              {evaluation.candidateProducts.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h5 className="text-sm font-bold text-[#F2F6F8] flex items-center gap-2">
                      <Car className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                      <span>
                        مدل‌های رسمی تاییدشده ({evaluation.candidateProducts.length} مدل):
                      </span>
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {evaluation.candidateProducts.map((item) => {
                      const capPart =
                        typeof item.capacityAh === 'number' ? `${item.capacityAh} Ah` : UNAVAILABLE_LABEL;
                      const ccaPart = typeof item.cca === 'number' ? ` · ${item.cca} CCA` : '';
                      const dimPart = item.dimensions
                        ? `${item.dimensions.length}×${item.dimensions.width}×${item.dimensions.height} mm`
                        : UNAVAILABLE_LABEL;
                      return (
                        <div
                          key={item.id}
                          className="p-4 rounded-lg bg-[#030B14] border border-[#202D3A] hover:border-[#00D2F8]/50 flex flex-col justify-between gap-3 transition-colors"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-spec font-bold text-[#00D2F8]" dir="ltr">
                                {item.brand} · {item.modelCode}
                              </span>
                              <span className="font-spec text-[#F2F6F8]" dir="ltr">
                                {capPart}
                                {ccaPart}
                              </span>
                            </div>
                            <h6 className="text-sm font-bold text-[#F2F6F8]">{item.nameFa}</h6>
                            <p className="text-[11px] text-[#8294A6] font-spec" dir="ltr">
                              {dimPart}
                              {item.construction ? ` · ${item.construction}` : ''}
                              {item.holdDown ? ` · ${item.holdDown}` : ''}
                            </p>
                          </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#202D3A]">
                          <button
                            type="button"
                            aria-label={`جزئیات فنی ${item.shortTitleFa} (${item.modelCode})`}
                            onClick={() => onNavigate('product', item.id)}
                            className="min-h-[38px] px-2.5 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] transition-colors"
                          >
                            جزئیات فنی
                          </button>
                          <button
                            type="button"
                            aria-label={`افزودن ${item.shortTitleFa} (${item.modelCode}) به سبد`}
                            onClick={() => onAddToCart(item.id)}
                            className="min-h-[38px] px-2.5 py-1.5 rounded bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
                          >
                            افزودن به سبد
                          </button>
                        </div>
                      </div>
                    );
                    })}
                  </div>
                </div>
              )}

              {/* Direct Technical Fitment Inquiry Form */}
              <div className="pt-5 border-t border-[#202D3A]">
                <h5 className="text-sm font-bold text-[#F2F6F8] mb-3 flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                  <span>
                    {selectedVehicleType === 'motorcycle'
                      ? 'ثبت درخواست استعلام مدل باتری موتورسیکلت'
                      : 'ثبت درخواست تایید نهایی سازگاری خودرو'}
                  </span>
                </h5>

                {inquirySubmitted ? (
                  <div className="p-4 rounded-lg bg-[#030B14] border border-[#00D2F8]/50 space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-[#00D2F8]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>پیش‌نمایش استعلام فنی آماده شد</span>
                    </div>
                    <p className="text-[#C4C6CD] leading-relaxed">
                      <strong>{inquiryName}</strong> ·{' '}
                      <span className="font-spec" dir="ltr">
                        {inquiryPhone}
                      </span>{' '}
                      · {evaluation.inquirySummaryFa}
                    </p>
                    <button
                      type="button"
                      onClick={() => setInquirySubmitted(false)}
                      className="text-[#00D2F8] hover:underline font-semibold"
                    >
                      ویرایش اطلاعات
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleInquirySubmit}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                  >
                    <div>
                      <label htmlFor="workflow-inq-name" className="block text-xs text-[#8294A6] mb-1">
                        نام و نام خانوادگی
                      </label>
                      <input
                        id="workflow-inq-name"
                        type="text"
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="نام شما"
                        className="w-full h-11 bg-[#030B14] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs text-[#F2F6F8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="workflow-inq-phone" className="block text-xs text-[#8294A6] mb-1">
                        شماره موبایل (مثال: 09143806550)
                      </label>
                      <input
                        id="workflow-inq-phone"
                        type="tel"
                        value={inquiryPhone}
                        onChange={(e) => setInquiryPhone(e.target.value)}
                        placeholder="09123456789"
                        dir="ltr"
                        className="w-full h-11 bg-[#030B14] border border-[#202D3A] focus:border-[#00D2F8] rounded-md px-3 text-xs font-spec text-[#F2F6F8] text-left focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 px-5 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold transition-colors"
                    >
                      ثبت پیش‌نمایش استعلام فنی
                    </button>
                    {inquiryError && (
                      <p role="alert" className="sm:col-span-3 text-xs text-[#ffb4ab]">
                        {inquiryError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

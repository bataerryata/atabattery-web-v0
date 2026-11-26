import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  getBrandById,
  getBrandCodeSummary,
  getDynamicCapacities,
  type BatteryCategory,
  type BatteryConstruction,
  type BatteryProduct,
  type BrandDefinition,
  type DimensionProfile,
  type ProductBrand,
} from '../data/catalog';
import { evaluateVehicleCompatibility, getProductDimensionKey } from './catalogLogic';

export type VehicleCategoryType = 'car' | 'motorcycle';
export type SelectorInputMode = 'vehicle' | 'manual';

export function getRelevantDimensionProfiles(
  profiles: readonly DimensionProfile[],
  categoryFilter: 'all' | BatteryCategory,
): DimensionProfile[] {
  if (categoryFilter === 'all') return [...profiles];
  return profiles.filter((profile) => profile.category === categoryFilter);
}

export function getRelevantCapacities(
  categoryFilter: 'all' | BatteryCategory,
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandFilter: 'all' | ProductBrand = 'all',
): readonly number[] {
  return getDynamicCapacities(products, brandFilter, categoryFilter);
}

export interface SelectorFlowInput {
  vehicleType: VehicleCategoryType;
  inputMode: SelectorInputMode;
  brandFilter: 'all' | ProductBrand;
  /** Car or heavy-duty make & model */
  makeName: string;
  modelName: string;
  yearLabel: string;
  /** Category sub-filter for car workflow ('all' | 'automotive' | 'heavy-duty' | string) */
  carCategoryFilter: 'all' | BatteryCategory;
  /** Manual specs */
  manualCapacityAh: number | null;
  manualDimensionsKey: string | null;
  manualConstruction: 'all' | BatteryConstruction;
}

export interface SelectorFlowResult {
  vehicleType: VehicleCategoryType;
  inputMode: SelectorInputMode;
  hasVerifiedCatalogSupport: boolean;
  verifiedVehicleFitment: false;
  statusLabelFa: string;
  explanationFa: string;
  candidateProducts: BatteryProduct[];
  inquirySummaryFa: string;
}

/**
 * Evaluates both Passenger Car and Motorcycle selection workflows across the central
 * multi-brand registry while enforcing strict data honesty:
 * - Never invents motorcycle battery models, capacities, or dimensions.
 * - Never invents inquiry-only brand products or unverified OEM fitments.
 */
export function evaluateSelectorFlow(
  products: readonly BatteryProduct[],
  input: SelectorFlowInput,
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): SelectorFlowResult {
  const brandCodeSummary = getBrandCodeSummary(brands, ' / ');

  if (input.vehicleType === 'motorcycle') {
    const modeNote =
      input.inputMode === 'manual'
        ? 'انتخاب دستی مشخصات باتری موتورسیکلت'
        : `موتورسیکلت «${input.makeName} — ${input.modelName} (${input.yearLabel})»`;

    const publishedBrandIds = new Set(
      brands.filter((b) => b.publicationStatus === 'published').map((b) => b.id),
    );
    const motoPool = products.filter(
      (p) =>
        p.category === 'motorcycle' &&
        publishedBrandIds.has(p.brand) &&
        (input.brandFilter === 'all' || p.brand === input.brandFilter),
    );

    if (motoPool.length === 0) {
      return {
        vehicleType: 'motorcycle',
        inputMode: input.inputMode,
        hasVerifiedCatalogSupport: false,
        verifiedVehicleFitment: false,
        statusLabelFa: 'مشخصات باتری موتورسیکلت در کاتالوگ آنلاین ثبت نشده است — نیازمند استعلام',
        explanationFa:
          'جدول مدل‌ها، ظرفیت آمپرساعت، ابعاد قالب و سازگاری دقیق باتری‌های موتورسیکلت در کاتالوگ آنلاین فعلی بارگذاری نشده است. برای بررسی موجودی و دریافت مدل متناسب، درخواست استعلام را ثبت کنید.',
        candidateProducts: [],
        inquirySummaryFa: `درخواست استعلام باتری موتورسیکلت | ${modeNote} | برند درخواستی: ${input.brandFilter === 'all' ? brandCodeSummary : input.brandFilter}`,
      };
    }

    let matchedMoto = [...motoPool];
    if (input.inputMode === 'manual') {
      if (input.manualCapacityAh !== null) {
        matchedMoto = matchedMoto.filter((p) => p.capacityAh === input.manualCapacityAh);
      }
      if (input.manualDimensionsKey) {
        matchedMoto = matchedMoto.filter(
          (p) => getProductDimensionKey(p) === input.manualDimensionsKey,
        );
      }
      if (input.manualConstruction !== 'all') {
        matchedMoto = matchedMoto.filter((p) => p.construction === input.manualConstruction);
      }
    }

    return {
      vehicleType: 'motorcycle',
      inputMode: input.inputMode,
      hasVerifiedCatalogSupport: matchedMoto.length > 0,
      verifiedVehicleFitment: false,
      statusLabelFa: 'مدل‌های منتشرشده موتورسیکلت — نیازمند تایید نهایی کارشناس',
      explanationFa:
        matchedMoto.length > 0
          ? 'مدل‌های ثبت‌شده موتورسیکلت از برندهای منتشرشده نمایش داده شده‌اند؛ تطبیق قطعی ابعاد، قطب و آمپراژ با موتورسیکلت شما پیش از خرید توسط کارشناس تایید می‌شود.'
          : 'در ترکیب فعلی فیلترهای موتورسیکلت مدلی یافت نشد؛ فیلترها را تغییر دهید یا درخواست استعلام ثبت کنید.',
      candidateProducts: matchedMoto,
      inquirySummaryFa: `استعلام باتری موتورسیکلت | ${modeNote} | برند درخواستی: ${input.brandFilter === 'all' ? brandCodeSummary : input.brandFilter}`,
    };
  }

  const selectedBrandDef =
    input.brandFilter === 'all' ? undefined : getBrandById(input.brandFilter, brands);
  const brandProducts =
    input.brandFilter === 'all'
      ? products
      : products.filter((p) => p.brand === input.brandFilter);

  // Any brand that is inquiry-only / coming-soon / has zero SKUs returns an honest inquiry flow
  if (
    input.brandFilter !== 'all' &&
    ((selectedBrandDef && selectedBrandDef.publicationStatus !== 'published') ||
      brandProducts.length === 0)
  ) {
    const base = evaluateVehicleCompatibility(
      products,
      input.makeName,
      input.modelName,
      input.yearLabel,
      input.manualCapacityAh,
      input.brandFilter,
      input.carCategoryFilter,
      input.manualDimensionsKey,
      brands,
    );
    const labelEn = selectedBrandDef?.nameEn ?? input.brandFilter;
    return {
      vehicleType: 'car',
      inputMode: input.inputMode,
      hasVerifiedCatalogSupport: false,
      verifiedVehicleFitment: false,
      statusLabelFa: base.statusLabelFa,
      explanationFa: base.explanationFa,
      candidateProducts: [],
      inquirySummaryFa: `استعلام باتری خودرو برند ${labelEn} | ${input.makeName} — ${input.modelName} (${input.yearLabel})`,
    };
  }

  const brandLabelFa =
    input.brandFilter === 'all'
      ? 'کاتالوگ رسمی'
      : selectedBrandDef
        ? `${selectedBrandDef.nameFa} (${selectedBrandDef.nameEn})`
        : input.brandFilter;

  if (input.inputMode === 'manual') {
    let pool = [...brandProducts];

    if (input.carCategoryFilter !== 'all') {
      pool = pool.filter((p) => p.category === input.carCategoryFilter);
    }
    if (input.manualCapacityAh !== null) {
      pool = pool.filter((p) => p.capacityAh === input.manualCapacityAh);
    }
    if (input.manualDimensionsKey) {
      pool = pool.filter((p) => getProductDimensionKey(p) === input.manualDimensionsKey);
    }
    if (input.manualConstruction !== 'all') {
      pool = pool.filter((p) => p.construction === input.manualConstruction);
    }

    const activeFiltersCount = [
      input.manualCapacityAh !== null,
      Boolean(input.manualDimensionsKey),
      input.manualConstruction !== 'all',
    ].filter(Boolean).length;

    return {
      vehicleType: 'car',
      inputMode: 'manual',
      hasVerifiedCatalogSupport: pool.length > 0,
      verifiedVehicleFitment: false,
      statusLabelFa:
        activeFiltersCount > 0
          ? `نتایج فیلتر دستی از ${brandLabelFa}`
          : `مدل‌های تأییدشده ${brandLabelFa} برای انتخاب دستی`,
      explanationFa:
        pool.length > 0
          ? `مدل‌های زیر مستقیماً مطابق فیلتر آمپراژ، ابعاد قالب و نوع ساختار از دیتاشیت رسمی ${brandLabelFa} فیلتر شده‌اند. پیش از نصب نهایی، پایه (Hold-Down) و چیدمان قطب توسط کارشناس تایید شود.`
          : `در ترکیب فعلی ظرفیت، ابعاد قالب و نوع ساختار انتخاب‌شده مدلی در ${brandLabelFa} وجود ندارد. یکی از فیلترها را تغییر دهید یا با کارشناس استعلام بگیرید.`,
      candidateProducts: pool,
      inquirySummaryFa: `انتخاب دستی باتری خودرو | برند: ${input.brandFilter === 'all' ? brandCodeSummary : input.brandFilter} | ظرفیت: ${input.manualCapacityAh ?? 'همه'} Ah | ابعاد: ${input.manualDimensionsKey ?? 'همه'} | ساختار: ${input.manualConstruction}`,
    };
  }

  // Vehicle selection mode for Car
  const compat = evaluateVehicleCompatibility(
    products,
    input.makeName,
    input.modelName,
    input.yearLabel,
    null,
    input.brandFilter,
    input.carCategoryFilter,
    null,
    brands,
  );

  // Also apply verified construction filter if user selected Sealed/non-Sealed
  const refined =
    input.manualConstruction === 'all'
      ? compat.candidateProducts
      : compat.candidateProducts.filter((p) => p.construction === input.manualConstruction);

  return {
    vehicleType: 'car',
    inputMode: 'vehicle',
    hasVerifiedCatalogSupport: refined.length > 0,
    verifiedVehicleFitment: false,
    statusLabelFa: compat.statusLabelFa,
    explanationFa: compat.explanationFa,
    candidateProducts: refined,
    inquirySummaryFa: `استعلام سازگاری باتری خودرو | ${input.makeName} — ${input.modelName} (${input.yearLabel}) | برند: ${input.brandFilter === 'all' ? brandCodeSummary : input.brandFilter}`,
  };
}

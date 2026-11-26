import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  TRADE_IN_POLICY,
  USED_BATTERY_PURCHASE_POLICY,
  getBrandById,
  type BatteryCategory,
  type BatteryConstruction,
  type BatteryProduct,
  type BrandDefinition,
  type CaseType,
  type DownloadResource,
  type KnowledgeArticle,
  type ProductBrand,
  type UsedBatteryPurchasePolicy,
} from '../data/catalog';

export type SortOption = 'capacity-asc' | 'capacity-desc' | 'cca-desc' | 'weight-asc';

export interface CatalogFilterState {
  searchQuery: string;
  brand: 'all' | ProductBrand;
  category: 'all' | BatteryCategory;
  capacityAh: number | 'all';
  voltage: 'all' | number;
  construction: 'all' | BatteryConstruction;
  caseType: 'all' | CaseType;
  dimensionsKey?: 'all' | string;
  compatibilityStatus?: 'all' | string;
  priceStockStatus?: 'all' | string;
  sortBy: SortOption;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OldBatteryCategory = 'automotive' | 'heavy-duty' | 'motorcycle' | 'unknown';
export type UsedBatteryBrandSelection = 'other' | 'unknown' | ProductBrand;
export type UsedBatteryServiceMode = 'new-only' | 'trade-in-with-new';

export interface TradeInDraft {
  enabled: boolean;
  serviceMode: UsedBatteryServiceMode;
  usedBrandSelection: UsedBatteryBrandSelection;
  usedCustomBrandName: string;
  targetBrand: ProductBrand;
  targetProductId: string;
  oldCategory: OldBatteryCategory;
  oldCapacityAh: number | 'unknown';
  oldConditionNotes: string;
  photoName?: string;
}

const DEFAULT_PUBLISHED_BRAND_ID: ProductBrand =
  BRAND_REGISTRY.find(
    (b) => b.publicationStatus === 'published' && CATALOG_PRODUCTS.some((p) => p.brand === b.id),
  )?.id ??
  BRAND_REGISTRY[0]?.id ??
  'ZIMA';

const DEFAULT_TARGET_PRODUCT_ID: string =
  CATALOG_PRODUCTS.find(
    (p) => p.brand === DEFAULT_PUBLISHED_BRAND_ID && p.capacityAh === 60,
  )?.id ??
  CATALOG_PRODUCTS.find((p) => p.brand === DEFAULT_PUBLISHED_BRAND_ID)?.id ??
  CATALOG_PRODUCTS[0]?.id ??
  '';

export const DEFAULT_TRADE_IN_DRAFT: TradeInDraft = {
  enabled: false,
  serviceMode: 'trade-in-with-new',
  usedBrandSelection: 'other',
  usedCustomBrandName: '',
  targetBrand: DEFAULT_PUBLISHED_BRAND_ID,
  targetProductId: DEFAULT_TARGET_PRODUCT_ID,
  oldCategory: 'automotive',
  oldCapacityAh: 'unknown',
  oldConditionNotes: '',
};

export interface UsedBatteryQuoteResult {
  hasCalculatedAmount: boolean;
  estimatedAmountToman: number | null;
  quoteStatusFa: string;
  policyStatementFa: string;
}

export interface TradeInInvoiceSummary {
  tradeInAttached: boolean;
  serviceMode: UsedBatteryServiceMode;
  usedBrandSummaryFa: string;
  usedCapacitySummaryFa: string;
  newBatteryPriceStatus: string;
  tradeInCreditStatus: string;
  finalPayableStatus: string;
  expertPolicyNote: string;
  quoteResult: UsedBatteryQuoteResult;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilterState = {
  searchQuery: '',
  brand: 'all',
  category: 'all',
  capacityAh: 'all',
  voltage: 'all',
  construction: 'all',
  caseType: 'all',
  dimensionsKey: 'all',
  compatibilityStatus: 'all',
  priceStockStatus: 'all',
  sortBy: 'capacity-asc',
};

export function normalizeSearchText(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return input
    .trim()
    .toLowerCase()
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)));
}

export function getProductDimensionKey(product: BatteryProduct): string | null {
  if (!product.dimensions) return null;
  return `${product.dimensions.length}x${product.dimensions.width}x${product.dimensions.height}`;
}

export function filterAndSortProducts(
  products: readonly BatteryProduct[],
  filters: CatalogFilterState,
): BatteryProduct[] {
  const q = normalizeSearchText(filters.searchQuery);
  const dimKey = filters.dimensionsKey ?? 'all';
  const compatStatus = filters.compatibilityStatus ?? 'all';
  const priceStockStatus = filters.priceStockStatus ?? 'all';

  const filtered = products.filter((item) => {
    if (filters.brand !== 'all' && item.brand !== filters.brand) {
      return false;
    }
    if (filters.category !== 'all' && item.category !== filters.category) {
      return false;
    }
    if (filters.capacityAh !== 'all' && item.capacityAh !== filters.capacityAh) {
      return false;
    }
    if (filters.voltage !== 'all' && item.voltage !== filters.voltage) {
      return false;
    }
    if (filters.construction !== 'all' && item.construction !== filters.construction) {
      return false;
    }
    if (filters.caseType !== 'all' && item.caseType !== filters.caseType) {
      return false;
    }
    if (dimKey !== 'all' && getProductDimensionKey(item) !== dimKey) {
      return false;
    }
    if (compatStatus !== 'all' && item.vehicleCompatibilityStatus !== compatStatus) {
      return false;
    }
    if (priceStockStatus !== 'all' && item.priceStatus !== priceStockStatus) {
      return false;
    }
    if (q.length > 0) {
      const customText = item.customSpecs?.map((s) => `${s.labelFa} ${s.value}`).join(' ') ?? '';
      const dimText = getProductDimensionKey(item) ?? '';
      const capText =
        typeof item.capacityAh === 'number'
          ? `${item.capacityAh} ${item.capacityAh}ah ${item.capacityAh} ah`
          : '';
      const searchable = [
        item.brand,
        item.parentCompany,
        item.businessIdentity,
        item.nameFa,
        item.shortTitleFa,
        item.modelCode,
        item.categoryFa,
        item.construction ?? '',
        item.constructionFa ?? '',
        item.caseType ?? '',
        capText,
        item.cca != null ? String(item.cca) : '',
        dimText,
        customText,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(q)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    const capA = a.capacityAh ?? Number.POSITIVE_INFINITY;
    const capB = b.capacityAh ?? Number.POSITIVE_INFINITY;
    const ccaA = a.cca ?? -1;
    const ccaB = b.cca ?? -1;
    const wtA = a.weightKg ?? Number.POSITIVE_INFINITY;
    const wtB = b.weightKg ?? Number.POSITIVE_INFINITY;
    const consA = a.construction ?? '';
    const consB = b.construction ?? '';

    switch (filters.sortBy) {
      case 'capacity-asc':
        return capA - capB || consA.localeCompare(consB);
      case 'capacity-desc':
        return (b.capacityAh ?? -1) - (a.capacityAh ?? -1) || consA.localeCompare(consB);
      case 'cca-desc':
        return ccaB - ccaA || capA - capB;
      case 'weight-asc':
        return wtA - wtB || capA - capB;
    }
  });

  return sorted;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

export interface GlobalSearchResult {
  brands: BrandDefinition[];
  products: BatteryProduct[];
  articles: KnowledgeArticle[];
  downloads: DownloadResource[];
}

export function globalSearchSite(
  query: string,
  products: readonly BatteryProduct[],
  articles: readonly KnowledgeArticle[],
  downloads: readonly DownloadResource[],
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): GlobalSearchResult {
  const q = normalizeSearchText(query);
  if (!q) {
    return {
      brands: [...brands],
      products: products.slice(0, 4),
      articles: articles.slice(0, 2),
      downloads: downloads.slice(0, 2),
    };
  }

  const matchedBrands = brands.filter((b) =>
    normalizeSearchText(`${b.id} ${b.nameFa} ${b.nameEn} ${b.taglineFa} ${b.summaryFa}`).includes(q),
  );

  const matchedProducts = filterAndSortProducts(products, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: q,
  });

  const matchedArticles = articles.filter((a) =>
    normalizeSearchText(`${a.titleFa} ${a.categoryFa} ${a.summaryFa} ${a.pointsFa.join(' ')}`).includes(
      q,
    ),
  );

  const matchedDownloads = downloads.filter((d) =>
    normalizeSearchText(`${d.titleFa} ${d.categoryFa} ${d.brand} ${d.descriptionFa}`).includes(q),
  );

  return {
    brands: matchedBrands,
    products: matchedProducts,
    articles: matchedArticles,
    downloads: matchedDownloads,
  };
}

export function addCartItem(items: CartItem[], productId: string, qty = 1): CartItem[] {
  const safeQty = Math.max(1, Math.floor(qty));
  const existing = items.find((i) => i.productId === productId);
  if (existing) {
    return items.map((i) =>
      i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + safeQty) } : i,
    );
  }
  return [...items, { productId, quantity: Math.min(99, safeQty) }];
}

export function updateCartQty(items: CartItem[], productId: string, nextQty: number): CartItem[] {
  if (nextQty <= 0) {
    return items.filter((i) => i.productId !== productId);
  }
  return items.map((i) =>
    i.productId === productId ? { ...i, quantity: Math.min(99, Math.floor(nextQty)) } : i,
  );
}

export function removeCartItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

export function getTotalCartUnits(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Evaluates a used battery purchase quote strictly according to company policy.
 * Monetary value is NEVER computed or displayed unless an approved company
 * rate per Ah is explicitly configured (`officialRatePerAhToman !== null && > 0`).
 */
export function evaluateUsedBatteryPurchaseQuote(
  usedCapacityAh: number | 'unknown',
  policy: UsedBatteryPurchasePolicy = USED_BATTERY_PURCHASE_POLICY,
): UsedBatteryQuoteResult {
  const rate = policy.officialRatePerAhToman;
  if (
    typeof rate === 'number' &&
    Number.isFinite(rate) &&
    rate > 0 &&
    typeof usedCapacityAh === 'number' &&
    Number.isFinite(usedCapacityAh) &&
    usedCapacityAh > 0
  ) {
    const estimated = Math.round(usedCapacityAh * rate);
    return {
      hasCalculatedAmount: true,
      estimatedAmountToman: estimated,
      quoteStatusFa: `${estimated.toLocaleString('fa-IR')} تومان (بر اساس تعرفه مصوب هر Ah)`,
      policyStatementFa: policy.policyStatementFa,
    };
  }

  return {
    hasCalculatedAmount: false,
    estimatedAmountToman: null,
    quoteStatusFa: policy.unconfiguredQuoteLabel,
    policyStatementFa: policy.policyStatementFa,
  };
}

export function formatUsedBatteryBrandLabel(
  draft: TradeInDraft,
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
  policy: UsedBatteryPurchasePolicy = USED_BATTERY_PURCHASE_POLICY,
): string {
  const custom = draft.usedCustomBrandName?.trim();
  if (draft.usedBrandSelection === 'unknown') {
    return custom ? `${policy.unknownBrandLabel} (${custom})` : policy.unknownBrandLabel;
  }
  if (draft.usedBrandSelection === 'other') {
    return custom ? custom : policy.otherBrandLabel;
  }
  const matched = getBrandById(draft.usedBrandSelection, brands);
  if (matched) {
    return custom ? `${matched.nameFa} (${matched.nameEn}) — ${custom}` : `${matched.nameFa} (${matched.nameEn})`;
  }
  return custom || draft.usedBrandSelection;
}

export function buildTradeInInvoiceSummary(
  draft: TradeInDraft,
  policy: UsedBatteryPurchasePolicy = USED_BATTERY_PURCHASE_POLICY,
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): TradeInInvoiceSummary {
  const quote = evaluateUsedBatteryPurchaseQuote(draft.oldCapacityAh, policy);
  const usedBrandSummaryFa = formatUsedBatteryBrandLabel(draft, brands, policy);
  const usedCapacitySummaryFa =
    typeof draft.oldCapacityAh === 'number' && draft.oldCapacityAh > 0
      ? `${draft.oldCapacityAh} Ah`
      : policy.unknownCapacityLabel;

  const hasUsedBattery = draft.enabled && draft.serviceMode === 'trade-in-with-new';

  if (!hasUsedBattery) {
    return {
      tradeInAttached: false,
      serviceMode: draft.serviceMode,
      usedBrandSummaryFa: 'بدون تحویل باتری فرسوده',
      usedCapacitySummaryFa: '—',
      newBatteryPriceStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
      tradeInCreditStatus: 'ندارد (خرید بدون تحویل باتری فرسوده)',
      finalPayableStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
      expertPolicyNote: policy.policyStatementFa,
      quoteResult: quote,
    };
  }

  return {
    tradeInAttached: true,
    serviceMode: 'trade-in-with-new',
    usedBrandSummaryFa,
    usedCapacitySummaryFa,
    newBatteryPriceStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
    tradeInCreditStatus: quote.quoteStatusFa,
    finalPayableStatus: policy.payableAmountLabel,
    expertPolicyNote: policy.policyStatementFa,
    quoteResult: quote,
  };
}

export function validateIranianMobile(phone: string): boolean {
  const normalized = normalizeSearchText(phone).replace(/[\s-]/g, '');
  return /^09\d{9}$/.test(normalized);
}

export function validateSerialCode(serial: string): boolean {
  const trimmed = normalizeSearchText(serial).replace(/\s+/g, '');
  return /^[a-z0-9-]{6,24}$/i.test(trimmed);
}

export function validateTrackingCode(code: string): boolean {
  const trimmed = normalizeSearchText(code).replace(/\s+/g, '');
  return /^[a-z0-9-]{5,24}$/i.test(trimmed);
}

export function validateEmailOptional(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function validateAttachmentFile(
  file: { name: string; size: number; type: string },
  kind: 'image' | 'document',
): { valid: boolean; errorFa?: string } {
  const maxBytes = 5 * 1024 * 1024;
  if (file.size <= 0) {
    return { valid: false, errorFa: 'فایل انتخاب‌شده خالی یا نامعتبر است.' };
  }
  if (file.size > maxBytes) {
    return { valid: false, errorFa: 'حجم فایل نباید بیش از ۵ مگابایت باشد.' };
  }
  const lowerName = file.name.toLowerCase();
  if (kind === 'image') {
    const okType =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|heic)$/i.test(lowerName);
    if (!okType) {
      return { valid: false, errorFa: 'فقط فایل‌های تصویری (JPG, PNG, WEBP) مجاز هستند.' };
    }
    return { valid: true };
  }
  const okDoc =
    file.type === 'application/pdf' ||
    file.type.startsWith('image/') ||
    /\.(pdf|png|jpe?g|webp)$/i.test(lowerName);
  if (!okDoc) {
    return { valid: false, errorFa: 'فرمت مجاز: PDF یا تصویر (JPG, PNG, WEBP).' };
  }
  return { valid: true };
}

export interface SelectorEvaluation {
  verifiedInDatabase: false;
  brandSelected: 'all' | ProductBrand;
  statusLabelFa: string;
  explanationFa: string;
  candidateProducts: BatteryProduct[];
}

export function evaluateVehicleCompatibility(
  products: readonly BatteryProduct[],
  makeName: string,
  modelName: string,
  yearLabel: string,
  manualCapacityAh: number | null,
  brandFilter: 'all' | ProductBrand = 'all',
  categoryFilter: 'all' | BatteryCategory = 'all',
  dimensionsKey: string | null = null,
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): SelectorEvaluation {
  const selectedBrandDef =
    brandFilter === 'all' ? undefined : getBrandById(brandFilter, brands);
  const brandPool: BatteryProduct[] =
    brandFilter === 'all' ? [...products] : products.filter((p) => p.brand === brandFilter);

  // Strict data integrity: inquiry-only, coming-soon, or unpopulated brands never fabricate products
  if (
    brandFilter !== 'all' &&
    ((selectedBrandDef && selectedBrandDef.publicationStatus !== 'published') ||
      brandPool.length === 0)
  ) {
    const labelFa = selectedBrandDef?.nameFa ?? brandFilter;
    const labelEn = selectedBrandDef?.nameEn ?? brandFilter;
    return {
      verifiedInDatabase: false,
      brandSelected: brandFilter,
      statusLabelFa: `برند ${labelFa} (${labelEn}) — نیازمند استعلام کارشناس`,
      explanationFa: `فهرست مدل‌ها و دیتاشیت فنی برند ${labelFa} (${labelEn}) در نسخه فعلی بارگذاری نشده است. برای دریافت کاتالوگ و تطبیق دقیق با خودروی خود درخواست استعلام ثبت کنید.`,
      candidateProducts: [],
    };
  }

  const brandDisplayName =
    brandFilter === 'all'
      ? 'کاتالوگ رسمی'
      : selectedBrandDef
        ? `${selectedBrandDef.nameFa} (${selectedBrandDef.nameEn})`
        : brandFilter;

  const categoryPool =
    categoryFilter === 'all' ? brandPool : brandPool.filter((p) => p.category === categoryFilter);
  const dimPool = dimensionsKey
    ? categoryPool.filter((p) => getProductDimensionKey(p) === dimensionsKey)
    : categoryPool;

  // Strict data integrity: never fabricate vehicle-to-battery compatibility
  if (manualCapacityAh !== null) {
    const matched = dimPool.filter((p) => p.capacityAh === manualCapacityAh);
    return {
      verifiedInDatabase: false,
      brandSelected: brandFilter,
      statusLabelFa: 'انتخاب دستی مشخصات — نیازمند تایید نهایی ابعاد و قطب',
      explanationFa:
        matched.length > 0
          ? `مدل‌های رسمی ${brandDisplayName} با ظرفیت ${manualCapacityAh} آمپرساعت نمایش داده شده‌اند. پیش از خرید نهایی، تطبیق دقیق ابعاد، پایه نگه‌دارنده و چیدمان قطب با خودروی شما نیازمند استعلام و تایید کارشناس است.`
          : 'در ترکیب فعلی رده کاربری، ابعاد قالب و ظرفیت انتخاب‌شده مدلی یافت نشد. فیلتر ابعاد یا رده را تغییر دهید یا از کارشناس استعلام بگیرید.',
      candidateProducts: matched,
    };
  }

  if (dimensionsKey) {
    return {
      verifiedInDatabase: false,
      brandSelected: brandFilter,
      statusLabelFa: 'جستجو بر اساس ابعاد فیزیکی قالب — نیازمند تایید نهایی',
      explanationFa:
        dimPool.length > 0
          ? `مدل‌های رسمی ${brandDisplayName} منطبق با ابعاد انتخاب‌شده نمایش داده شده‌اند. پیش از نصب، نوع پایه و چیدمان قطب توسط کارشناس بررسی شود.`
          : 'در رده کاربری انتخاب‌شده مدلی با این ابعاد قالب یافت نشد؛ فیلتر رده کاربری را روی «همه رده‌ها» قرار دهید.',
      candidateProducts: dimPool,
    };
  }

  const isHeavy = makeName.includes('تجاری') || makeName.includes('سنگین');
  const preferredCategory: BatteryCategory = isHeavy ? 'heavy-duty' : 'automotive';
  const hasPreferredCategory = brandPool.some((p) => p.category === preferredCategory);
  const candidates =
    categoryFilter !== 'all'
      ? categoryPool
      : hasPreferredCategory
        ? brandPool.filter((p) => p.category === preferredCategory)
        : brandPool;

  return {
    verifiedInDatabase: false,
    brandSelected: brandFilter,
    statusLabelFa: 'نیازمند استعلام و تایید کارشناس فنی',
    explanationFa: `برای خودروی «${makeName} — ${modelName} (${yearLabel})»، جدول تطبیق قطعی خودرو به باتری در سامانه فعلی بارگذاری نشده است. لطفاً مشخصات قالب (طول، عرض، ارتفاع و پایه) را بررسی یا درخواست استعلام فنی ثبت کنید.`,
    candidateProducts: candidates,
  };
}

import {
  BRAND_PROFILES,
  TRADE_IN_POLICY,
  type BatteryCategory,
  type BatteryConstruction,
  type BatteryProduct,
  type CaseType,
  type DownloadResource,
  type KnowledgeArticle,
  type ProductBrand,
} from '../data/catalog';

export type SortOption = 'capacity-asc' | 'capacity-desc' | 'cca-desc' | 'weight-asc';

export interface CatalogFilterState {
  searchQuery: string;
  brand: 'all' | ProductBrand;
  category: 'all' | BatteryCategory;
  capacityAh: number | 'all';
  voltage: 'all' | 12;
  construction: 'all' | BatteryConstruction;
  caseType: 'all' | CaseType;
  dimensionsKey?: 'all' | string;
  compatibilityStatus?: 'all' | 'نیازمند استعلام';
  priceStockStatus?: 'all' | 'نیازمند استعلام';
  sortBy: SortOption;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OldBatteryCategory = 'automotive' | 'heavy-duty' | 'unknown';

export interface TradeInDraft {
  enabled: boolean;
  targetBrand: ProductBrand;
  targetProductId: string;
  oldCategory: OldBatteryCategory;
  oldCapacityAh: number | 'unknown';
  oldConditionNotes: string;
  photoName?: string;
}

export const DEFAULT_TRADE_IN_DRAFT: TradeInDraft = {
  enabled: false,
  targetBrand: 'ZIMA',
  targetProductId: 'zima-auto-60-smf56010',
  oldCategory: 'automotive',
  oldCapacityAh: 'unknown',
  oldConditionNotes: '',
};

export interface TradeInInvoiceSummary {
  tradeInAttached: boolean;
  newBatteryPriceStatus: typeof TRADE_IN_POLICY.newBatteryPriceLabel;
  tradeInCreditStatus: string;
  finalPayableStatus: string;
  expertPolicyNote: typeof TRADE_IN_POLICY.expertNoteFa;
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

export function getProductDimensionKey(product: BatteryProduct): string {
  return `${product.dimensions.length}x${product.dimensions.width}x${product.dimensions.height}`;
}

export function filterAndSortProducts(
  products: BatteryProduct[],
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
      const searchable = [
        item.brand,
        item.parentCompany,
        item.businessIdentity,
        item.nameFa,
        item.shortTitleFa,
        item.modelCode,
        item.categoryFa,
        item.construction,
        item.constructionFa,
        item.caseType,
        String(item.capacityAh),
        `${item.capacityAh}ah`,
        `${item.capacityAh} ah`,
        String(item.cca),
        getProductDimensionKey(item),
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
    switch (filters.sortBy) {
      case 'capacity-asc':
        return a.capacityAh - b.capacityAh || a.construction.localeCompare(b.construction);
      case 'capacity-desc':
        return b.capacityAh - a.capacityAh || a.construction.localeCompare(b.construction);
      case 'cca-desc':
        return b.cca - a.cca || a.capacityAh - b.capacityAh;
      case 'weight-asc':
        return a.weightKg - b.weightKg;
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
  products: BatteryProduct[];
  articles: KnowledgeArticle[];
  downloads: DownloadResource[];
}

export function globalSearchSite(
  query: string,
  products: BatteryProduct[],
  articles: KnowledgeArticle[],
  downloads: DownloadResource[],
): GlobalSearchResult {
  const q = normalizeSearchText(query);
  if (!q) {
    return {
      products: products.slice(0, 4),
      articles: articles.slice(0, 2),
      downloads: downloads.slice(0, 2),
    };
  }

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

export function buildTradeInInvoiceSummary(draft: TradeInDraft): TradeInInvoiceSummary {
  if (!draft.enabled) {
    return {
      tradeInAttached: false,
      newBatteryPriceStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
      tradeInCreditStatus: 'فعال نشده',
      finalPayableStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
      expertPolicyNote: TRADE_IN_POLICY.expertNoteFa,
    };
  }
  return {
    tradeInAttached: true,
    newBatteryPriceStatus: TRADE_IN_POLICY.newBatteryPriceLabel,
    tradeInCreditStatus: TRADE_IN_POLICY.tradeInCreditLabel,
    finalPayableStatus: TRADE_IN_POLICY.payableAmountLabel,
    expertPolicyNote: TRADE_IN_POLICY.expertNoteFa,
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
  products: BatteryProduct[],
  makeName: string,
  modelName: string,
  yearLabel: string,
  manualCapacityAh: number | null,
  brandFilter: 'all' | ProductBrand = 'all',
  categoryFilter: 'all' | BatteryCategory = 'all',
  dimensionsKey: string | null = null,
): SelectorEvaluation {
  // Strict data integrity: ASA catalog specs are not loaded yet — never invent ASA products
  if (brandFilter === 'ASA') {
    return {
      verifiedInDatabase: false,
      brandSelected: 'ASA',
      statusLabelFa: `برند ${BRAND_PROFILES.ASA.nameFa} (ASA) — نیازمند استعلام کارشناس`,
      explanationFa:
        'فهرست مدل‌ها و دیتاشیت فنی برند آسا (ASA) در نسخه فعلی بارگذاری نشده است. ما هرگز مدل یا ظرفیت تاییدنشده برای برند ASA تولید نمی‌کنیم؛ برای دریافت کاتالوگ و تطبیق دقیق با خودروی خود درخواست استعلام ثبت کنید.',
      candidateProducts: [],
    };
  }

  const brandPool =
    brandFilter === 'all' ? products : products.filter((p) => p.brand === brandFilter);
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
          ? `مدل‌های رسمی زیما (ZIMA) با ظرفیت ${manualCapacityAh} آمپرساعت نمایش داده شده‌اند. پیش از خرید نهایی، تطبیق دقیق ابعاد، پایه نگه‌دارنده و چیدمان قطب با خودروی شما نیازمند استعلام و تایید کارشناس است.`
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
          ? 'مدل‌های رسمی زیما (ZIMA) منطبق با ابعاد انتخاب‌شده نمایش داده شده‌اند. پیش از نصب، نوع پایه (B13/B00) و چیدمان قطب توسط کارشناس بررسی شود.'
          : 'در رده کاربری انتخاب‌شده مدلی با این ابعاد قالب یافت نشد؛ فیلتر رده کاربری را روی «همه رده‌ها» قرار دهید.',
      candidateProducts: dimPool,
    };
  }

  const isHeavy = makeName.includes('تجاری') || makeName.includes('سنگین');
  const candidates =
    categoryFilter !== 'all'
      ? categoryPool
      : brandPool.filter((p) => (isHeavy ? p.category === 'heavy-duty' : p.category === 'automotive'));

  return {
    verifiedInDatabase: false,
    brandSelected: brandFilter,
    statusLabelFa: 'نیازمند استعلام و تایید کارشناس فنی',
    explanationFa: `برای خودروی «${makeName} — ${modelName} (${yearLabel})»، جدول تطبیق قطعی کارخانه‌ای در سامانه فعلی بارگذاری نشده است. ما هرگز سازگاری تاییدنشده نمایش نمی‌دهیم؛ لطفاً مشخصات قالب (طول، عرض، ارتفاع و پایه) را بررسی یا درخواست استعلام فنی ثبت کنید.`,
    candidateProducts: candidates,
  };
}

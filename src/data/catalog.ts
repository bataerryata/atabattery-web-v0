export type KnownBrandId = 'ZIMA' | 'ASA';
export type ProductBrand = KnownBrandId | (string & {});
export type KnownBatteryCategory = 'automotive' | 'heavy-duty';
export type BatteryCategory = KnownBatteryCategory | (string & {});
export type BatteryConstruction = 'Sealed' | 'non-Sealed' | (string & {});
export type CaseType = 'L2' | 'L3' | 'B' | (string & {});
export type BrandPublicationStatus = 'published' | 'inquiry-only' | 'coming-soon';

export interface BatteryDimensions {
  length: number;
  width: number;
  height: number;
  totalHeight: number;
}

export interface ProductCustomSpec {
  labelFa: string;
  value: string;
  ltr?: boolean;
}

export interface BatteryProduct {
  id: string;
  brand: ProductBrand;
  parentCompany: string;
  businessIdentity: string;
  nameFa: string;
  shortTitleFa: string;
  category: BatteryCategory;
  categoryFa: string;
  caseType?: CaseType | null;
  modelCode: string;
  modelDuplicateNote?: string;
  construction?: BatteryConstruction | null;
  constructionFa?: string | null;
  voltage?: number | null;
  capacityAh?: number | null;
  cca?: number | null;
  ccaNote?: string;
  terminalType?: string | null;
  terminalLayout?: string | null;
  holdDown?: 'B13' | 'B00' | (string & {}) | null;
  dimensions?: BatteryDimensions | null;
  printedSideDimensions?: string;
  weightKg?: number | null;
  priceStatus: string;
  inventoryStatus: string;
  vehicleCompatibilityStatus: string;
  warrantyNoteFa?: string | null;
  standardRef?: string;
  image?: string | null;
  highlightsFa: string[];
  faqs: { q: string; a: string }[];
  /** Optional custom specification rows for future heterogeneous product lines (UPS, motorcycle, VRLA, etc.) */
  customSpecs?: ProductCustomSpec[];
  /** Optional editorial flag to highlight product in homepage brand showcase */
  featuredInShowcase?: boolean;
}

export interface HoldDownSpec {
  code: 'B00' | 'B13' | 'B16' | 'B09' | 'B01' | (string & {});
  series: string;
  detailsFa: string;
}

export interface BrandDefinition {
  id: ProductBrand;
  slug: string;
  nameFa: string;
  nameEn: string;
  accentHex: string;
  /** Number of trailing characters in nameEn highlighted with accentHex when no external SVG mark is set */
  wordmarkAccentTrailingChars?: number;
  logoSrc?: string;
  taglineFa: string;
  statusFa: string;
  publicationStatus: BrandPublicationStatus;
  supportedCategories: BatteryCategory[];
  catalogCount: number;
  hasCatalogSpecs: boolean;
  summaryFa: string;
  defaultWarrantyFa?: string;
  isiriStandard?: string;
}

/** Backwards-compatible type alias */
export type BrandProfile = BrandDefinition;

export interface CategoryDefinition {
  id: BatteryCategory;
  labelFa: string;
  shortLabelFa: string;
  rangeHintFa?: string;
}

export const UNAVAILABLE_LABEL = 'نیازمند استعلام';

export const ASSETS = {
  selectorCar: '/src/assets/images/selector_passenger_car_1795339242337.webp',
  selectorMotorcycle: '/src/assets/images/selector_motorcycle_1795339243055.webp',
  automotiveBattery: '/src/assets/images/zima_auto_clean_1794909473991.webp',
  heavyDutyBattery: '/src/assets/images/zima_hd_clean_1794909474413.webp',
  plateTech: '/src/assets/images/plate_tech_clean_1794909474458.webp',
} as const;

/**
 * Finalized 5-second video-only cinematic intro configuration.
 * No static poster or car fallback image is used before, during, or after playback.
 */
export const INTRO_MEDIA = {
  desktopVideoSrc: '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4' as string | null,
  mobileVideoSrc: '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4' as string | null,
  maxDurationMs: 5000,
} as const;

export interface ParentCompanyProfile {
  parentCompanyFa: string;
  parentCompanyEn: string;
  foundedYearFa: string;
  parkOriginFa: string;
  productScopeFa: string;
  businessBrandFa: string;
  businessBrandEn: string;
  officialAtaLogoSrc: string;
  headerLightAtaLogoSrc: string;
  salesPhones: readonly string[];
  hqPhones: readonly string[];
  socialPhones: readonly string[];
  websites: readonly string[];
  addressFa: string;
  isiriStandard: string;
}

export const PARENT_COMPANY: ParentCompanyProfile = {
  parentCompanyFa: 'شرکت قلب صنعت جهان',
  parentCompanyEn: 'Ghalb Sanat Jahan',
  foundedYearFa: '۱۳۹۴',
  parkOriginFa: 'پارک علم و فناوری تبریز',
  productScopeFa:
    'فعال در زمینه تأمین و عرضه باتری‌های خودروهای سبک و سنگین و اقلام مرتبط',
  businessBrandFa: 'آتا باتری',
  businessBrandEn: 'ATA Battery',
  /** Official uploaded ATA Battery vector logo asset path */
  officialAtaLogoSrc: '/assets/aistudio/Logo_ata_96f3b9d9.svg',
  /** Header-specific light SVG variant derived from the official vector paths (ice-white + cyan on transparent background) */
  headerLightAtaLogoSrc: '/assets/aistudio/Logo_ata_header_light.svg',
  salesPhones: ['09960032373', '09143806550'],
  hqPhones: ['041-33122325', '041-33122321'],
  socialPhones: ['09960032373', '09143806550'],
  websites: ['www.atabattery.com', 'www.atabattery.ir'],
  addressFa: 'شهرک صنعتی تبریز ۴ (قاسم سلیمانی)، کوی نوآوران، نوآور ۱، پلاک ۹۹',
  isiriStandard: '7788534005',
};

/** Backwards-compatible alias for corporate contact details */
export const OFFICIAL_CONTACT = PARENT_COMPANY;

export interface CommercialAvailabilityPolicy {
  defaultPriceStatus: string;
  defaultInventoryStatus: string;
  onlinePaymentEnabled: false;
  disclosureFa: string;
}

export const COMMERCIAL_AVAILABILITY_POLICY: CommercialAvailabilityPolicy = {
  defaultPriceStatus: UNAVAILABLE_LABEL,
  defaultInventoryStatus: UNAVAILABLE_LABEL,
  onlinePaymentEnabled: false,
  disclosureFa:
    'قیمت روز، موجودی انبار و شرایط فروش در این نسخه صرفاً پس از استعلام مستقیم از واحد فروش اعلام می‌شود و پرداخت آنلاین غیرفعال است.',
};

export interface VehicleCompatibilityPolicy {
  verifiedFitmentDatabaseLoaded: false;
  defaultStatus: string;
  guidanceFa: string;
}

export const VEHICLE_COMPATIBILITY_POLICY: VehicleCompatibilityPolicy = {
  verifiedFitmentDatabaseLoaded: false,
  defaultStatus: UNAVAILABLE_LABEL,
  guidanceFa:
    'جدول تطبیق قطعی خودرو به باتری در سامانه فعلی بارگذاری نشده است و تطبیق ابعاد قالب، پایه نگه‌دارنده و چیدمان قطب پیش از خرید نیازمند استعلام کارشناس است.',
};

export interface WarrantyRule {
  id: string;
  brandId: ProductBrand | 'ALL';
  category: BatteryCategory | 'all';
  isVerifiedInCatalog: boolean;
  badgeFa: string;
  titleFa: string;
  summaryFa: string;
  standardRef?: string;
}

export const WARRANTY_RULES: WarrantyRule[] = [
  {
    id: 'zima-automotive',
    brandId: 'ZIMA',
    category: 'automotive',
    isVerifiedInCatalog: true,
    badgeFa: 'اطلاعات مندرج در کاتالوگ رسمی (سری سواری زیما)',
    titleFa: '۱۴ ماه ضمانت تعویض (خودروهای سواری ZIMA)',
    summaryFa:
      'بر اساس کاتالوگ رسمی خودروهای سواری زیما، این محصولات با «۱۴ ماه ضمانت واقعی تعویض» و استاندارد ملی ایران به شماره ۷۷۸۸۵۳۴۰۰۵ معرفی شده‌اند. جزئیات کامل شرایط، استثنائات و ثبت سریال نیازمند استعلام رسمی است.',
    standardRef: PARENT_COMPANY.isiriStandard,
  },
  {
    id: 'zima-heavy-and-inquiry-brands',
    brandId: 'ALL',
    category: 'heavy-duty',
    isVerifiedInCatalog: false,
    badgeFa: 'سایر رده‌ها و برندهای استعلامی',
    titleFa: `وضعیت ضوابط تفصیلی: ${UNAVAILABLE_LABEL}`,
    summaryFa:
      'مدت گارانتی باتری‌های سنگین زیما (۱۵۰ و ۲۰۰ آمپرساعت)، شرایط گارانتی برندهای فاقد دیتاشیت منتشرشده (مانند ASA) و متن کامل آیین‌نامه شرایط ابطال ضمانت در داده‌های فعلی موجود نیست و نیازمند استعلام است.',
  },
];

export const PRODUCT_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'automotive',
    labelFa: 'خودرو سواری',
    shortLabelFa: 'سواری',
    rangeHintFa: '۵۰ تا ۷۴ Ah',
  },
  {
    id: 'heavy-duty',
    labelFa: 'سنگین و تجاری',
    shortLabelFa: 'سنگین',
    rangeHintFa: '۱۵۰ و ۲۰۰ Ah',
  },
];

export const BRAND_REGISTRY: BrandDefinition[] = [
  {
    id: 'ZIMA',
    slug: 'zima',
    nameFa: 'زیما',
    nameEn: 'ZIMA',
    accentHex: '#00D2F8',
    wordmarkAccentTrailingChars: 1,
    taglineFa: 'برند تخصصی باتری‌های سواری و سنگین تجاری',
    statusFa: 'کاتالوگ فنی کامل (۹ مدل رسمی)',
    publicationStatus: 'published',
    supportedCategories: ['automotive', 'heavy-duty'],
    catalogCount: 9,
    hasCatalogSpecs: true,
    summaryFa:
      'محصولات زیما (ZIMA) در دو رده خودروهای سواری (۵۰ تا ۷۴ آمپرساعت سیلد) و خودروهای سنگین (۱۵۰ و ۲۰۰ آمپرساعت سیلد و غیرسیلد) با فناوری صفحات اکسپند شده سرب-کلسیم و استاندارد ملی ایران ارائه می‌شوند.',
    defaultWarrantyFa: 'سری سواری: ۱۴ ماه ضمانت تعویض (سایر رده‌ها نیازمند استعلام)',
    isiriStandard: OFFICIAL_CONTACT.isiriStandard,
  },
  {
    id: 'ASA',
    slug: 'asa',
    nameFa: 'آسا',
    nameEn: 'ASA',
    accentHex: '#D4AF37',
    wordmarkAccentTrailingChars: 1,
    taglineFa: 'برند قابل عرضه در سبد محصولات آتا باتری',
    statusFa: 'نیازمند استعلام — کاتالوگ فنی در دست بارگذاری',
    publicationStatus: 'inquiry-only',
    supportedCategories: ['automotive', 'heavy-duty'],
    catalogCount: 0,
    hasCatalogSpecs: false,
    summaryFa:
      'آسا (ASA) یکی از برندهای قابل عرضه در سبد آتا باتری است. در نسخه فعلی، فهرست مدل‌ها، ظرفیت‌ها و دیتاشیت فنی اختصاصی برند آسا ثبت نشده و دریافت اطلاعات دقیق نیازمند استعلام از واحد فروش است.',
  },
];

export const BRAND_PROFILES: Record<string, BrandDefinition> = Object.fromEntries(
  BRAND_REGISTRY.map((b) => [b.id, b]),
);

/**
 * Company-wide used battery purchasing policy (ATA Battery / Ghalb Sanat Jahan).
 * Accepts ALL battery brands regardless of whether the customer buys a new battery
 * or matches a catalog brand. Monetary value is NEVER computed unless an approved
 * company rate per Ah is explicitly configured.
 */
export interface UsedBatteryPurchasePolicy {
  titleFa: string;
  headlineFa: string;
  policyStatementFa: string;
  expertNoteFa: string;
  allBrandsAccepted: true;
  /** Keep null unless company explicitly configures an official rate per Ah in Toman */
  officialRatePerAhToman: number | null;
  unconfiguredQuoteLabel: string;
  newBatteryPriceLabel: string;
  tradeInCreditLabel: string;
  payableAmountLabel: string;
  unknownCapacityLabel: string;
  otherBrandLabel: string;
  unknownBrandLabel: string;
}

export const USED_BATTERY_PURCHASE_POLICY: UsedBatteryPurchasePolicy = {
  titleFa: 'تحویل باتری فرسوده هم‌زمان با خرید باتری جدید',
  headlineFa: 'هنگام خرید باتری جدید، باتری فرسوده خود را تحویل دهید.',
  policyStatementFa:
    'خرید مستقل باتری فرسوده انجام نمی‌شود و پذیرش باتری فرسوده فقط هم‌زمان با خرید باتری جدید امکان‌پذیر است. باتری فرسوده با هر برندی پذیرفته می‌شود و مبلغ آن فقط پس از بررسی و تأیید کارشناسی مشخص خواهد شد.',
  expertNoteFa:
    'پذیرش باتری فرسوده با هر برندی فقط هم‌زمان با خرید باتری جدید انجام می‌شود و مبلغ نهایی پس از بررسی و تأیید کارشناسی تعیین می‌گردد.',
  allBrandsAccepted: true,
  officialRatePerAhToman: null,
  unconfiguredQuoteLabel: 'مبلغ پس از بررسی و تأیید کارشناسی تعیین می‌شود',
  newBatteryPriceLabel: 'نیازمند استعلام',
  tradeInCreditLabel: 'مبلغ پس از بررسی و تأیید کارشناسی تعیین می‌شود',
  payableAmountLabel: 'مبلغ پس از بررسی و تأیید کارشناسی تعیین می‌شود',
  unknownCapacityLabel: 'نامشخص / بررسی توسط کارشناس',
  otherBrandLabel: 'سایر برندها (متفرقه داخلی و خارجی)',
  unknownBrandLabel: 'نامشخص / بدون اطلاع از برند',
};

/** Backwards-compatible alias */
export const TRADE_IN_POLICY = USED_BATTERY_PURCHASE_POLICY;

export const USED_BATTERY_COMMON_AH_PRESETS = [5, 7, 9, 35, 45, 50, 55, 60, 66, 70, 74, 90, 100, 150, 200] as const;

export const HOLD_DOWN_SPECS: HoldDownSpec[] = [
  { code: 'B00', series: 'NS-B-C/D6', detailsFa: 'پایه تخت بدون لبه گیره‌دار — ویژه قالب‌های سنگین سری B' },
  { code: 'B13', series: 'L1-L2-L3', detailsFa: 'لبه ۱۰.۵ میلی‌متری با شیارهای استاندارد — ویژه قالب‌های سواری L2 و L3' },
  { code: 'B16', series: 'L5', detailsFa: 'لبه ۵ شیاره با زاویه ۳۵ درجه — ویژه قالب‌های L5' },
  { code: 'B09', series: 'D26', detailsFa: 'لبه ۳ شیاره — ویژه قالب D26' },
  { code: 'B01', series: 'D31', detailsFa: 'لبه ۳ شیاره ۱۰.۵ میلی‌متری — ویژه قالب D31' },
];

const AUTOMOTIVE_FAQS = [
  {
    q: 'آیا این باتری نیاز به سرریز آب مقطر و نگهداری دوره‌ای دارد؟',
    a: 'خیر؛ مدل‌های SMF سری سواری زیما از نوع سیلد بدون نیاز به نگهداری (Sealed Maintenance-Free) هستند.',
  },
  {
    q: 'وضعیت سازگاری این مدل با خودروی خاص من چگونه مشخص می‌شود؟',
    a: 'تطبیق قطعی خودرو در کاتالوگ فعلی ثبت نشده و نیازمند استعلام و بررسی ابعاد قالب (L2/L3)، پایه (B13) و چیدمان قطب توسط کارشناس است.',
  },
  {
    q: 'شرایط و مدت زمان گارانتی این محصول چگونه است؟',
    a: 'در کاتالوگ خودروهای سواری زیما به ۱۴ ماه ضمانت تعویض اشاره شده است؛ جزئیات کامل شرایط، استثنائات و ثبت سریال نیازمند استعلام رسمی است.',
  },
];

const HEAVY_DUTY_FAQS = [
  {
    q: 'تفاوت نسخه Sealed و non-Sealed در ظرفیت‌های سنگین چیست؟',
    a: 'نسخه SMF65020 به صورت سیلد (بدون نیاز به بازبینی دوره‌ای سطح الکترولیت) و نسخه LM65010 به صورت غیرسیلد (non-Sealed) با ارتفاع کل متفاوت عرضه می‌شود.',
  },
  {
    q: 'چرا کد مدل در ظرفیت‌های ۱۵۰ و ۲۰۰ آمپر مشابه درج شده است؟',
    a: 'کدهای LM65010 و SMF65020 عیناً مطابق جدول کاتالوگ رسمی زیما درج شده‌اند و در سامانه به تفکیک ظرفیت (۱۵۰ یا ۲۰۰ آمپرساعت) و شناسه یکتای داخلی دسته‌بندی می‌شوند.',
  },
  {
    q: 'قیمت، موجودی انبار و مدت ضمانت سری سنگین چگونه اعلام می‌شود؟',
    a: 'بهای روز، وضعیت موجودی و جزئیات گارانتی این مدل نیازمند استعلام مستقیم از واحد فروش است.',
  },
];

/**
 * Unified central product catalog across all published brands.
 * Adding a future brand's verified SKUs here automatically integrates them across
 * catalog filters, search, homepage brand showcase, downloads, and product detail views.
 */
export const CATALOG_PRODUCTS: BatteryProduct[] = [
  // ================= ZIMA AUTOMOTIVE (50, 55, 60, 66, 74 Ah) =================
  {
    id: 'zima-auto-50-smf55010',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری خودرویی زیما ۵۰ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۵۰ آمپر (SMF55010)',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L2',
    modelCode: 'SMF55010',
    construction: 'Sealed',
    constructionFa: 'سیلد (MF)',
    voltage: 12,
    capacityAh: 50,
    cca: 300,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 240, width: 175, height: 188, totalHeight: 188 },
    printedSideDimensions: '248 × 175 × 188 mm',
    weightKg: 13.6,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: 'مطابق کاتالوگ سواری زیما: ۱۴ ماه ضمانت تعویض (شرایط تکمیلی نیازمند استعلام)',
    standardRef: 'استاندارد ملی ایران ۷۷۸۸۵۳۴۰۰۵',
    image: ASSETS.automotiveBattery,
    highlightsFa: [
      'صفحات اکسپند شده سرب-کلسیم با نرخ تخلیه خودبه‌خود پایین',
      'بدون نیاز به نگهداری دوره‌ای (Maintenance-Free)',
      'قالب استاندارد L2 با پایه نگه‌دارنده B13',
    ],
    faqs: AUTOMOTIVE_FAQS,
  },
  {
    id: 'zima-auto-55-smf55510',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری خودرویی زیما ۵۵ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۵۵ آمپر (SMF55510)',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L2',
    modelCode: 'SMF55510',
    construction: 'Sealed',
    constructionFa: 'سیلد (MF)',
    voltage: 12,
    capacityAh: 55,
    cca: 320,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 240, width: 175, height: 188, totalHeight: 188 },
    printedSideDimensions: '248 × 175 × 188 mm',
    weightKg: 14.2,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: 'مطابق کاتالوگ سواری زیما: ۱۴ ماه ضمانت تعویض (شرایط تکمیلی نیازمند استعلام)',
    standardRef: 'استاندارد ملی ایران ۷۷۸۸۵۳۴۰۰۵',
    image: ASSETS.automotiveBattery,
    featuredInShowcase: true,
    highlightsFa: [
      'استارت سریع و مطمئن در شرایط دمایی گرم و سرد',
      'طراحی بهینه شبکه صفحات مقاوم در برابر لرزش و خوردگی',
      'قالب استاندارد L2 با پایه نگه‌دارنده B13',
    ],
    faqs: AUTOMOTIVE_FAQS,
  },
  {
    id: 'zima-auto-60-smf56010',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری خودرویی زیما ۶۰ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۶۰ آمپر (SMF56010)',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L2',
    modelCode: 'SMF56010',
    construction: 'Sealed',
    constructionFa: 'سیلد (MF)',
    voltage: 12,
    capacityAh: 60,
    cca: 380,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 240, width: 175, height: 188, totalHeight: 188 },
    printedSideDimensions: '282 × 167 × 192 mm',
    weightKg: 14.8,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: 'مطابق کاتالوگ سواری زیما: ۱۴ ماه ضمانت تعویض (شرایط تکمیلی نیازمند استعلام)',
    standardRef: 'استاندارد ملی ایران ۷۷۸۸۵۳۴۰۰۵',
    image: ASSETS.automotiveBattery,
    highlightsFa: [
      'آمپر استارت سرد ۳۸۰ آمپر مطابق استاندارد ISIRI/EN در منفی ۱۸ درجه',
      'صفحات اکسپند شده با هدایت الکتریکی یکنواخت',
      'مناسب کاربری‌های شهری و خانوادگی در قالب L2',
    ],
    faqs: AUTOMOTIVE_FAQS,
  },
  {
    id: 'zima-auto-66-smf56610',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری خودرویی زیما ۶۶ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۶۶ آمپر (SMF56610)',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L3',
    modelCode: 'SMF56610',
    construction: 'Sealed',
    constructionFa: 'سیلد (MF)',
    voltage: 12,
    capacityAh: 66,
    cca: 420,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 278, width: 175, height: 188, totalHeight: 188 },
    printedSideDimensions: '285 × 174 × 192 mm',
    weightKg: 16.7,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: 'مطابق کاتالوگ سواری زیما: ۱۴ ماه ضمانت تعویض (شرایط تکمیلی نیازمند استعلام)',
    standardRef: 'استاندارد ملی ایران ۷۷۸۸۵۳۴۰۰۵',
    image: ASSETS.automotiveBattery,
    highlightsFa: [
      'جریان استارت سرد ۴۲۰ آمپر با پایداری ولتاژ بالا',
      'قالب بزرگ‌تر L3 با طول ۲۷۸ میلی‌متر و پایه B13',
      'مقاومت بالا در برابر نشت و سولفاته شدن',
    ],
    faqs: AUTOMOTIVE_FAQS,
  },
  {
    id: 'zima-auto-74-smf57410',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری خودرویی زیما ۷۴ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۷۴ آمپر (SMF57410)',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L3',
    modelCode: 'SMF57410',
    construction: 'Sealed',
    constructionFa: 'سیلد (MF)',
    voltage: 12,
    capacityAh: 74,
    cca: 480,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 278, width: 175, height: 188, totalHeight: 188 },
    printedSideDimensions: '272 × 174 × 192 mm',
    weightKg: 17.3,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: 'مطابق کاتالوگ سواری زیما: ۱۴ ماه ضمانت تعویض (شرایط تکمیلی نیازمند استعلام)',
    standardRef: 'استاندارد ملی ایران ۷۷۸۸۵۳۴۰۰۵',
    image: ASSETS.automotiveBattery,
    featuredInShowcase: true,
    highlightsFa: [
      'بالاترین ظرفیت سری سواری زیما با ۴۸۰ آمپر استارت سرد (CCA)',
      'عملکرد پایدار در خودروهای نیمه‌لوکس و تجهیزات پرمصرف',
      'طول عمر چرخه‌ای بالا با صفحات اکسپند شده سرب-کلسیم',
    ],
    faqs: AUTOMOTIVE_FAQS,
  },

  // ================= ZIMA HEAVY-DUTY (150 & 200 Ah Sealed / non-Sealed) =================
  {
    id: 'zima-hd-150-lm65010',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری سنگین زیما ۱۵۰ آمپر ساعت غیرسیلد',
    shortTitleFa: 'زیما ۱۵۰ آمپر non-Sealed (LM65010)',
    category: 'heavy-duty',
    categoryFa: 'سنگین',
    caseType: 'B',
    modelCode: 'LM65010',
    modelDuplicateNote: 'کد مدل مطابق جدول کاتالوگ رسمی (مشترک با ظرفیت ۲۰۰ آمپر غیرسیلد)',
    construction: 'non-Sealed',
    constructionFa: 'غیرسیلد (non-Sealed)',
    voltage: 12,
    capacityAh: 150,
    cca: 750,
    ccaNote: 'در جدول فنی ۷۵۰ آمپر و در خلاصه چاپی ۷۰۰ آمپر درج شده است',
    terminalType: 'T1',
    terminalLayout: '2',
    holdDown: 'B00',
    dimensions: { length: 513, width: 222, height: 192, totalHeight: 215 },
    printedSideDimensions: '468 × 208 × 194 mm (ارتفاع کل 215)',
    weightKg: 40.2,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: UNAVAILABLE_LABEL,
    image: ASSETS.heavyDutyBattery,
    highlightsFa: [
      'استارت قوی و عمر طولانی ویژه ناوگان‌های سنگین و مسیرهای سخت',
      'تاب‌آوری بالا در برابر لرزش جاده و شرایط عملیاتی دشوار',
      'ساختار غیرسیلد قابل سرویس با چیدمان قطب ۲ و پایه B00',
    ],
    faqs: HEAVY_DUTY_FAQS,
  },
  {
    id: 'zima-hd-150-smf65020',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری سنگین زیما ۱۵۰ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۱۵۰ آمپر Sealed (SMF65020)',
    category: 'heavy-duty',
    categoryFa: 'سنگین',
    caseType: 'B',
    modelCode: 'SMF65020',
    modelDuplicateNote: 'کد مدل مطابق جدول کاتالوگ رسمی (مشترک با ظرفیت ۲۰۰ آمپر سیلد)',
    construction: 'Sealed',
    constructionFa: 'سیلد (Sealed)',
    voltage: 12,
    capacityAh: 150,
    cca: 750,
    ccaNote: 'در جدول فنی ۷۵۰ آمپر و در خلاصه چاپی ۷۰۰ آمپر درج شده است',
    terminalType: 'T1',
    terminalLayout: '2',
    holdDown: 'B00',
    dimensions: { length: 513, width: 222, height: 202, totalHeight: 223 },
    printedSideDimensions: '468 × 208 × 194 mm (خلاصه چاپی ظرفیت ۱۵۰)',
    weightKg: 40.2,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: UNAVAILABLE_LABEL,
    image: ASSETS.heavyDutyBattery,
    featuredInShowcase: true,
    highlightsFa: [
      'نسخه سیلد ۱۵۰ آمپرساعت بدون نیاز به بازبینی مداوم الکترولیت',
      'عملکرد پایدار برای ناوگان باری، اتوبوس‌ها و ماشین‌آلات سنگین',
      'ساختار مقاوم با ارتفاع کل ۲۲۳ میلی‌متر و پایه B00',
    ],
    faqs: HEAVY_DUTY_FAQS,
  },
  {
    id: 'zima-hd-200-lm65010',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری سنگین زیما ۲۰۰ آمپر ساعت غیرسیلد',
    shortTitleFa: 'زیما ۲۰۰ آمپر non-Sealed (LM65010)',
    category: 'heavy-duty',
    categoryFa: 'سنگین',
    caseType: 'B',
    modelCode: 'LM65010',
    modelDuplicateNote: 'کد مدل مطابق جدول کاتالوگ رسمی (مشترک با ظرفیت ۱۵۰ آمپر غیرسیلد)',
    construction: 'non-Sealed',
    constructionFa: 'غیرسیلد (non-Sealed)',
    voltage: 12,
    capacityAh: 200,
    cca: 950,
    terminalType: 'T1',
    terminalLayout: '2',
    holdDown: 'B00',
    dimensions: { length: 513, width: 222, height: 192, totalHeight: 215 },
    printedSideDimensions: '513 × 212 × 211 mm (ارتفاع کل 237)',
    weightKg: 47.4,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: UNAVAILABLE_LABEL,
    image: ASSETS.heavyDutyBattery,
    featuredInShowcase: true,
    highlightsFa: [
      'جریان استارت سرد ۹۵۰ آمپر ویژه پیشرانه‌های دیزلی سنگین',
      'توان مضاعف برای کاربری‌های پیوسته، کشنده‌ها و تجهیزات صنعتی',
      'ساختار غیرسیلد با وزن ۴۷.۴۰ کیلوگرم و پایه B00',
    ],
    faqs: HEAVY_DUTY_FAQS,
  },
  {
    id: 'zima-hd-200-smf65020',
    brand: 'ZIMA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری سنگین زیما ۲۰۰ آمپر ساعت سیلد',
    shortTitleFa: 'زیما ۲۰۰ آمپر Sealed (SMF65020)',
    category: 'heavy-duty',
    categoryFa: 'سنگین',
    caseType: 'B',
    modelCode: 'SMF65020',
    modelDuplicateNote: 'کد مدل مطابق جدول کاتالوگ رسمی (مشترک با ظرفیت ۱۵۰ آمپر سیلد)',
    construction: 'Sealed',
    constructionFa: 'سیلد (Sealed)',
    voltage: 12,
    capacityAh: 200,
    cca: 950,
    terminalType: 'T1',
    terminalLayout: '2',
    holdDown: 'B00',
    dimensions: { length: 513, width: 222, height: 202, totalHeight: 223 },
    printedSideDimensions: '513 × 212 × 211 mm (ارتفاع کل 237)',
    weightKg: 47.4,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: UNAVAILABLE_LABEL,
    image: ASSETS.heavyDutyBattery,
    highlightsFa: [
      'بالاترین ظرفیت سبد سنگین زیما در نسخه سیلد (SMF)',
      'مناسب ناوگان‌های بین‌شهری، راهسازی و ژنراتورهای راه‌انداز',
      'جریان استارت سرد ۹۵۰ آمپر و کاهش نیاز به سرویس دوره‌ای',
    ],
    faqs: HEAVY_DUTY_FAQS,
  },
];

/** Derived brand-scoped subset retained for legacy helper compatibility */
export const ZIMA_CATALOG: BatteryProduct[] = CATALOG_PRODUCTS.filter((p) => p.brand === 'ZIMA');

export const CATALOG_CAPACITIES: number[] = Array.from(
  new Set(
    CATALOG_PRODUCTS.map((p) => p.capacityAh).filter(
      (cap): cap is number => typeof cap === 'number' && Number.isFinite(cap),
    ),
  ),
).sort((a, b) => a - b);

export interface DimensionProfile {
  key: string;
  labelFa: string;
  caseType: CaseType;
  dimensionsMm: string;
  category: BatteryCategory;
}

export const DIMENSION_PROFILES: DimensionProfile[] = [
  {
    key: '240x175x188',
    labelFa: 'قالب L2 سواری (۵۰، ۵۵ و ۶۰ آمپر)',
    caseType: 'L2',
    dimensionsMm: '240 × 175 × 188 mm',
    category: 'automotive',
  },
  {
    key: '278x175x188',
    labelFa: 'قالب L3 سواری (۶۶ و ۷۴ آمپر)',
    caseType: 'L3',
    dimensionsMm: '278 × 175 × 188 mm',
    category: 'automotive',
  },
  {
    key: '513x222x192',
    labelFa: 'قالب B سنگین غیرسیلد (۱۵۰ و ۲۰۰ آمپر)',
    caseType: 'B',
    dimensionsMm: '513 × 222 × 192 mm',
    category: 'heavy-duty',
  },
  {
    key: '513x222x202',
    labelFa: 'قالب B سنگین سیلد (۱۵۰ و ۲۰۰ آمپر)',
    caseType: 'B',
    dimensionsMm: '513 × 222 × 202 mm',
    category: 'heavy-duty',
  },
];

export function getBrandById(
  brandId: string,
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): BrandDefinition | undefined {
  return brands.find((b) => b.id === brandId);
}

export function getBrandProducts(
  brandId: string,
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
): BatteryProduct[] {
  if (brandId === 'all') return [...products];
  return products.filter((p) => p.brand === brandId);
}

export function getPublishedBrands(
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
): BrandDefinition[] {
  return brands.filter(
    (b) => b.publicationStatus === 'published' && products.some((p) => p.brand === b.id),
  );
}

export function getDynamicCapacities(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  category: string = 'all',
): number[] {
  const pool = products.filter(
    (p) =>
      (brandId === 'all' || p.brand === brandId) &&
      (category === 'all' || p.category === category),
  );
  return Array.from(
    new Set(
      pool
        .map((p) => p.capacityAh)
        .filter((cap): cap is number => typeof cap === 'number' && Number.isFinite(cap)),
    ),
  ).sort((a, b) => a - b);
}

export function getDynamicDimensionProfiles(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  category: string = 'all',
  knownProfiles: readonly DimensionProfile[] = DIMENSION_PROFILES,
): DimensionProfile[] {
  const pool = products.filter(
    (p) =>
      (brandId === 'all' || p.brand === brandId) &&
      (category === 'all' || p.category === category),
  );
  const seen = new Map<string, DimensionProfile>();
  for (const item of pool) {
    if (!item.dimensions) continue;
    const key = `${item.dimensions.length}x${item.dimensions.width}x${item.dimensions.height}`;
    if (seen.has(key)) continue;
    const matchedKnown = knownProfiles.find((d) => d.key === key);
    if (matchedKnown) {
      seen.set(key, matchedKnown);
    } else {
      seen.set(key, {
        key,
        labelFa: `${item.categoryFa}${item.caseType ? ` (${item.caseType})` : ''}`,
        caseType: item.caseType ?? 'Custom',
        dimensionsMm: `${item.dimensions.length} × ${item.dimensions.width} × ${item.dimensions.height} mm`,
        category: item.category,
      });
    }
  }
  return Array.from(seen.values());
}

export function getDynamicCategories(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  knownCategories: readonly CategoryDefinition[] = PRODUCT_CATEGORIES,
): CategoryDefinition[] {
  const pool = products.filter((p) => brandId === 'all' || p.brand === brandId);
  const seenIds = new Set<string>(pool.map((p) => p.category));
  const result: CategoryDefinition[] = [];
  for (const cat of knownCategories) {
    if (seenIds.has(cat.id) || pool.length === 0) {
      result.push(cat);
      seenIds.delete(cat.id);
    }
  }
  for (const extraId of seenIds) {
    const sample = pool.find((p) => p.category === extraId);
    result.push({
      id: extraId,
      labelFa: sample?.categoryFa ?? extraId,
      shortLabelFa: sample?.categoryFa ?? extraId,
    });
  }
  return result;
}

export function getBrandNamesSummaryFa(
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
): string {
  return brands.map((b) => `${b.nameFa} (${b.nameEn})`).join(' و ');
}

export function getBrandCodeSummary(
  brands: readonly BrandDefinition[] = BRAND_REGISTRY,
  separator = ' و ',
): string {
  return brands.map((b) => b.nameEn).join(separator);
}

export function getBrandSkuCount(
  brandId: string,
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
): number {
  return getBrandProducts(brandId, products).length;
}

export function getDynamicVoltages(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  category: string = 'all',
): number[] {
  const pool = products.filter(
    (p) =>
      (brandId === 'all' || p.brand === brandId) &&
      (category === 'all' || p.category === category),
  );
  return Array.from(
    new Set(
      pool
        .map((p) => p.voltage)
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v)),
    ),
  ).sort((a, b) => a - b);
}

export function getDynamicConstructions(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  category: string = 'all',
): BatteryConstruction[] {
  const pool = products.filter(
    (p) =>
      (brandId === 'all' || p.brand === brandId) &&
      (category === 'all' || p.category === category),
  );
  return Array.from(
    new Set(
      pool.map((p) => p.construction).filter((c): c is BatteryConstruction => Boolean(c)),
    ),
  );
}

export function getDynamicCaseTypes(
  products: readonly BatteryProduct[] = CATALOG_PRODUCTS,
  brandId: string = 'all',
  category: string = 'all',
): CaseType[] {
  const pool = products.filter(
    (p) =>
      (brandId === 'all' || p.brand === brandId) &&
      (category === 'all' || p.category === category),
  );
  return Array.from(
    new Set(pool.map((p) => p.caseType).filter((ct): ct is CaseType => Boolean(ct))),
  );
}

export function getConstructionLabelFa(construction: BatteryConstruction): string {
  if (construction === 'Sealed') return 'سیلد (Sealed)';
  if (construction === 'non-Sealed') return 'غیرسیلد (non-Sealed)';
  return construction;
}

export function getWarrantyRuleForProduct(
  product: BatteryProduct,
  brand?: BrandDefinition,
  rules: readonly WarrantyRule[] = WARRANTY_RULES,
): string {
  if (product.warrantyNoteFa) return product.warrantyNoteFa;
  const exact = rules.find(
    (r) =>
      (r.brandId === product.brand || r.brandId === 'ALL') &&
      (r.category === product.category || r.category === 'all') &&
      r.isVerifiedInCatalog,
  );
  if (exact) return exact.summaryFa;
  if (brand?.defaultWarrantyFa) return brand.defaultWarrantyFa;
  return UNAVAILABLE_LABEL;
}

export interface VehicleMakeOption {
  id: string;
  nameFa: string;
  models: string[];
  categoryHint: BatteryCategory;
}

export const VEHICLE_MAKES: VehicleMakeOption[] = [
  {
    id: 'ikco',
    nameFa: 'ایران خودرو',
    models: ['پژو ۲۰۶', 'پژو ۲۰۷i', 'پژو پارس', 'دنا / دنا پلاس', 'تارا', 'سمند / سورن', 'رانا'],
    categoryHint: 'automotive',
  },
  {
    id: 'saipa',
    nameFa: 'سایپا',
    models: ['شاهین', 'کوییک', 'ساینا', 'تیبا', 'پراید', 'آریا'],
    categoryHint: 'automotive',
  },
  {
    id: 'renault',
    nameFa: 'رنو',
    models: ['تندر ۹۰ (L90)', 'ساندرو', 'مگان', 'تالیسمان', 'کولئوس'],
    categoryHint: 'automotive',
  },
  {
    id: 'hyundai-kia',
    nameFa: 'هیوندای / کیا',
    models: ['النترا', 'سوناتا', 'سانتافه', 'توسان', 'سراتو', 'اپتیما', 'اسپورتیج'],
    categoryHint: 'automotive',
  },
  {
    id: 'mvm-chery',
    nameFa: 'مدیران خودرو / فونیکس',
    models: ['تیگو ۷ / ۸', 'آریزو ۵ / ۶', 'X22 / X33 / X55', 'فیدلیتی / دیگنیتی'],
    categoryHint: 'automotive',
  },
  {
    id: 'commercial',
    nameFa: 'خودروهای تجاری و سنگین',
    models: ['کشنده‌های سنگین', 'کامیون و کمپرسی', 'اتوبوس بین‌شهری', 'ماشین‌آلات راهسازی'],
    categoryHint: 'heavy-duty',
  },
];

export interface MotorcycleMakeOption {
  id: string;
  nameFa: string;
  models: string[];
}

export const MOTORCYCLE_MAKES: MotorcycleMakeOption[] = [
  {
    id: 'honda-style',
    nameFa: 'هوندا / طرح هندا',
    models: ['CDI 125 / 150', 'CB / کلیک طرح', 'تورینگ / تریل'],
  },
  {
    id: 'yamaha',
    nameFa: 'یاماها',
    models: ['آیروکس (Aerox)', 'NMAX / XMAX', 'MT / R15 / R25'],
  },
  {
    id: 'bajaj-pulsar',
    nameFa: 'باجاج / پالس',
    models: ['پالس NS200 / RS200', 'باکسر / دومینار', 'پالس 180 / 220'],
  },
  {
    id: 'kavir-benelli',
    nameFa: 'کویر / بنلی / کیلویی',
    models: ['بنلی TNT / Leoncino', 'اسکوترهای شهری', 'تک‌سیلندرهای انژکتوری'],
  },
  {
    id: 'suzuki-kawasaki',
    nameFa: 'سوزوکی / کاوازاکی',
    models: ['GSX / V-Strom', 'نینجا / Z', 'سایر مدل‌های اسپرت'],
  },
  {
    id: 'other-moto',
    nameFa: 'سایر موتورسیکلت‌ها',
    models: ['اسکوتر برقی / بنزینی', 'موتورسیکلت چهارچرخ (ATV)', 'مدل سفارشی / ناوگان پیک'],
  },
];

export const VEHICLE_YEARS = [
  '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
  '۱۳۹۷ تا ۱۴۰۰ (2018 - 2021)',
  '۱۳۹۳ تا ۱۳۹۶ (2014 - 2017)',
  'قبل از ۱۳۹۳ (Pre-2014)',
];

export const OFFICIAL_CATALOG_PDF_URL =
  '/assets/aistudio/______________________________________1__7d1347fe.pdf';

export interface KnowledgeArticle {
  id: string;
  categoryFa: string;
  titleFa: string;
  summaryFa: string;
  readTimeFa: string;
  pointsFa: string[];
  relatedActionRoute: 'selector' | 'catalog' | 'warranty' | 'downloads';
  relatedActionLabel: string;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'expanded-metal-grids',
    categoryFa: 'مهندسی و فناوری صفحات',
    titleFa: 'فناوری صفحات اکسپند شده سرب-کلسیم (Expanded Metal Grids)',
    summaryFa:
      'چرا ساختار پانچ و کشش مکانیکی در باتری‌های زیما باعث پایداری ولتاژ، کاهش تخلیه خودبه‌خود و افزایش عمر چرخه‌ای می‌شود.',
    readTimeFa: '۴ دقیقه مطالعه',
    pointsFa: [
      'در فرآیند اکسپند متال، ورق آلیاژی سرب-کلسیم بدون ذوب مجدد پانچ و کشیده می‌شود و شبکه‌ای یکنواخت با تراکم دانه بالا شکل می‌گیرد.',
      'هدایت الکتریکی یکنواخت در کل سطح صفحه، افت ولتاژ لحظه‌ای در زمان استارت سرد (-18°C) را کاهش می‌دهد.',
      'مقاومت مکانیکی بالاتر در برابر لرزش جاده و خوردگی شبکه‌ای نسبت به صفحات ریخته‌گری سنتی.',
      'آلیاژ سرب-کلسیم نرخ مصرف آب و خوددشارژ در حالت توقف خودرو را به حداقل می‌رساند.',
    ],
    relatedActionRoute: 'catalog',
    relatedActionLabel: 'مشاهده مدل‌های کاتالوگ',
  },
  {
    id: 'selection-guide-dimensions-cca',
    categoryFa: 'راهنمای انتخاب باتری',
    titleFa: 'اصول انتخاب باتری مناسب: ظرفیت (Ah)، CCA، تیپ قالب و پایه Hold-Down',
    summaryFa:
      'چهار شاخص فنی کلیدی برای تطبیق دقیق باتری سواری (L2/L3) و سنگین (سری B) بدون ریسک نصب اشتباه.',
    readTimeFa: '۵ دقیقه مطالعه',
    pointsFa: [
      'ظرفیت اسمی (Ah در ۲۰ ساعت و ۲۵ درجه): بیانگر میزان انرژی قابل تحویل؛ برای خودروهای سواری زیما از ۵۰ تا ۷۴ آمپرساعت و برای سنگین ۱۵۰ و ۲۰۰ آمپرساعت عرضه می‌شود.',
      'آمپر استارت سرد (CCA در منفی ۱۸ درجه مطابق ISIRI/EN): شاخص حیاتی توان استارت‌زنی پیشرانه در هوای سرد.',
      'ابعاد و تیپ قالب (L2 طول ۲۴۰ میلی‌متر، L3 طول ۲۷۸ میلی‌متر، سری B سنگین طول ۵۱۳ میلی‌متر) و پایه نگه‌دارنده (B13 در سواری و B00 در سنگین).',
      'چیدمان قطب (Terminal Layout 0 در سواری و Layout 2 در سنگین زیما) باید پیش از نصب با کابل‌کشی خودرو تطبیق داده شود.',
    ],
    relatedActionRoute: 'selector',
    relatedActionLabel: 'شروع انتخابگر هوشمند',
  },
  {
    id: 'sealed-vs-non-sealed-maintenance',
    categoryFa: 'نگهداری و افزایش طول عمر',
    titleFa: 'تفاوت باتری سیلد (SMF) و غیرسیلد (non-Sealed) و نکات نگهداری فصلی',
    summaryFa:
      'راهنمای عملی مراقبت از باتری خودروهای سواری و ناوگان‌های سنگین در گرما و سرمای شدید.',
    readTimeFa: '۴ دقیقه مطالعه',
    pointsFa: [
      'مدل‌های سیلد سواری زیما (SMF55010 تا SMF57410) و مدل سنگین SMF65020 بدون نیاز به سرریز آب مقطر هستند.',
      'در مدل‌های غیرسیلد سنگین (LM65010 در ظرفیت‌های ۱۵۰ و ۲۰۰ آمپر)، بازبینی دوره‌ای سطح الکترولیت در سرویس‌های ناوگان توصیه می‌شود.',
      'بازبینی سلامت دینام (ولتاژ شارژ مجاز) و تمیز نگه‌داشتن بست‌های قطب T1 از سولفاته‌شدن زودرس جلوگیری می‌کند.',
      'در توقف‌های طولانی‌مدت، اتصال مصرف‌کننده‌های جانبی خاموش و سلامت ولتاژ استراحت بررسی شود.',
    ],
    relatedActionRoute: 'warranty',
    relatedActionLabel: 'بررسی ضوابط گارانتی',
  },
  {
    id: 'failure-symptoms-diagnostics',
    categoryFa: 'عیب‌یابی کاربردی',
    titleFa: 'علائم افت توان و زمان تعویض باتری خودرو چیست؟',
    summaryFa:
      'نشانه‌های الکتریکی و مکانیکی که پیش از ازکارافتادن کامل باتری باید بررسی شوند.',
    readTimeFa: '۳ دقیقه مطالعه',
    pointsFa: [
      'کند شدن چرخش استارت به‌ویژه در استارت اول صبح یا دماهای پایین.',
      'افت محسوس روشنایی چراغ‌ها هنگام استارت‌زدن یا روشن‌شدن هم‌زمان تجهیزات برقی.',
      'نیاز به استارت‌های پیاپی پس از توقف کوتاه‌مدت یا تغییر شکل ظاهری بدنه در اثر گرمای بیش‌ازحد و شارژ ناهماهنگ دینام.',
      USED_BATTERY_PURCHASE_POLICY.policyStatementFa,
    ],
    relatedActionRoute: 'downloads',
    relatedActionLabel: 'مشاهده کاتالوگ رسمی PDF',
  },
];

export interface DownloadResource {
  id: string;
  titleFa: string;
  categoryFa: string;
  fileType: 'PDF' | 'DATASHEET';
  brand: ProductBrand | 'ATA';
  descriptionFa: string;
  url: string | null;
  statusFa: string;
}

export const DOWNLOAD_RESOURCES: DownloadResource[] = [
  {
    id: 'official-catalog-pdf',
    titleFa: 'کاتالوگ جامع رسمی باتری‌های شرکت قلب صنعت جهان (آتا باتری · زیما)',
    categoryFa: 'کاتالوگ رسمی شرکت',
    fileType: 'PDF',
    brand: 'ATA',
    descriptionFa:
      'فایل رسمی PDF شامل معرفی شرکت قلب صنعت جهان، مشخصات کامل ۹ مدل باتری سواری و سنگین برند زیما (ZIMA)، ابعاد قالب‌ها، پروفیل‌های پایه (Hold-Down) و اطلاعات تماس رسمی.',
    url: OFFICIAL_CATALOG_PDF_URL,
    statusFa: 'آماده دانلود مستقیم',
  },
  {
    id: 'zima-automotive-datasheet',
    titleFa: 'دیتاشیت فنی سری سواری زیما (۵۰ تا ۷۴ آمپرساعت سیلد)',
    categoryFa: 'جدول مشخصات سواری',
    fileType: 'DATASHEET',
    brand: 'ZIMA',
    descriptionFa:
      'خلاصه مشخصات ۵ مدل سواری ZIMA شامل کدهای SMF55010 تا SMF57410، قالب L2/L3، پایه B13، قطب T1 و جریان استارت سرد CCA از ۳۰۰ تا ۴۸۰ آمپر.',
    url: OFFICIAL_CATALOG_PDF_URL,
    statusFa: 'موجود در کاتالوگ رسمی',
  },
  {
    id: 'zima-heavy-datasheet',
    titleFa: 'دیتاشیت فنی سری سنگین زیما (۱۵۰ و ۲۰۰ آمپرساعت Sealed / non-Sealed)',
    categoryFa: 'جدول مشخصات سنگین',
    fileType: 'DATASHEET',
    brand: 'ZIMA',
    descriptionFa:
      'مشخصات ۴ مدل سنگین ZIMA شامل کدهای LM65010 (غیرسیلد) و SMF65020 (سیلد) در ظرفیت‌های ۱۵۰ و ۲۰۰ آمپر، قالب B و پایه B00.',
    url: OFFICIAL_CATALOG_PDF_URL,
    statusFa: 'موجود در کاتالوگ رسمی',
  },
  {
    id: 'asa-brand-catalog-status',
    titleFa: 'کاتالوگ و دیتاشیت فنی اختصاصی برند آسا (ASA)',
    categoryFa: 'کاتالوگ برند ASA',
    fileType: 'PDF',
    brand: 'ASA',
    descriptionFa:
      'نسخه دیجیتال کاتالوگ اختصاصی برند آسا (ASA) هنوز در سامانه بارگذاری نشده است. برای دریافت لیست مدل‌ها و مشخصات فنی با واحد فروش تماس بگیرید.',
    url: null,
    statusFa: UNAVAILABLE_LABEL,
  },
];

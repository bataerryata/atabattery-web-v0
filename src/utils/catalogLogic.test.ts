import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  COMMERCIAL_AVAILABILITY_POLICY,
  DOWNLOAD_RESOURCES,
  KNOWLEDGE_ARTICLES,
  PARENT_COMPANY,
  TRADE_IN_POLICY,
  UNAVAILABLE_LABEL,
  USED_BATTERY_PURCHASE_POLICY,
  VEHICLE_COMPATIBILITY_POLICY,
  WARRANTY_RULES,
  ZIMA_CATALOG,
  getBrandById,
  getBrandProducts,
  getBrandSkuCount,
  getConstructionLabelFa,
  getDynamicCapacities,
  getDynamicCaseTypes,
  getDynamicCategories,
  getDynamicConstructions,
  getDynamicDimensionProfiles,
  getDynamicVoltages,
  getPublishedBrands,
  getWarrantyRuleForProduct,
  type BatteryProduct,
  type BrandDefinition,
} from '../data/catalog';
import {
  DEFAULT_CATALOG_FILTERS,
  DEFAULT_TRADE_IN_DRAFT,
  addCartItem,
  buildTradeInInvoiceSummary,
  evaluateUsedBatteryPurchaseQuote,
  evaluateVehicleCompatibility,
  filterAndSortProducts,
  formatUsedBatteryBrandLabel,
  getProductDimensionKey,
  getTotalCartUnits,
  globalSearchSite,
  normalizeSearchText,
  paginateItems,
  removeCartItem,
  updateCartQty,
  validateAttachmentFile,
  validateEmailOptional,
  validateIranianMobile,
  validateSerialCode,
  validateTrackingCode,
} from './catalogLogic';

test('catalog preserves all 9 official ZIMA entries inside CATALOG_PRODUCTS with unique IDs and hierarchy', () => {
  assert.equal(ZIMA_CATALOG.length, 9);
  assert.equal(CATALOG_PRODUCTS.length, 9);

  const uniqueIds = new Set(CATALOG_PRODUCTS.map((p) => p.id));
  assert.equal(uniqueIds.size, 9);

  const lm65010Items = ZIMA_CATALOG.filter((p) => p.modelCode === 'LM65010');
  assert.equal(lm65010Items.length, 2);
  assert.deepEqual(
    lm65010Items.map((i) => i.capacityAh),
    [150, 200],
  );

  const smf65020Items = ZIMA_CATALOG.filter((p) => p.modelCode === 'SMF65020');
  assert.equal(smf65020Items.length, 2);
  assert.deepEqual(
    smf65020Items.map((i) => i.capacityAh),
    [150, 200],
  );

  for (const item of CATALOG_PRODUCTS) {
    assert.equal(item.brand, 'ZIMA');
    assert.equal(item.parentCompany, 'شرکت قلب صنعت جهان');
    assert.equal(item.businessIdentity, 'ATA Battery');
    assert.equal(item.priceStatus, UNAVAILABLE_LABEL);
    assert.equal(item.inventoryStatus, UNAVAILABLE_LABEL);
    assert.equal(item.vehicleCompatibilityStatus, UNAVAILABLE_LABEL);
  }
});

test('filtering by brand (ZIMA vs ASA), voltage, category, construction, dimensions, capacity, and search works honestly', () => {
  const zimaAll = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    brand: 'ZIMA',
  });
  assert.equal(zimaAll.length, 9);

  const asaAll = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    brand: 'ASA',
  });
  assert.equal(asaAll.length, 0);

  const volt12 = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    voltage: 12,
  });
  assert.equal(volt12.length, 9);

  const autoOnly = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    category: 'automotive',
  });
  assert.equal(autoOnly.length, 5);

  const l3ByDimensions = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    dimensionsKey: '278x175x188',
  });
  assert.equal(l3ByDimensions.length, 2);
  assert.deepEqual(
    l3ByDimensions.map((p) => p.capacityAh),
    [66, 74],
  );
  assert.equal(getProductDimensionKey(l3ByDimensions[0]), '278x175x188');

  const heavySealed = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    category: 'heavy-duty',
    construction: 'Sealed',
  });
  assert.equal(heavySealed.length, 2);
  assert.deepEqual(
    heavySealed.map((p) => p.modelCode),
    ['SMF65020', 'SMF65020'],
  );

  const byPersianCapacity = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: '۷۴',
  });
  assert.equal(byPersianCapacity.length, 1);
  assert.equal(byPersianCapacity[0].modelCode, 'SMF57410');

  const byModelCode = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: 'LM65010',
  });
  assert.equal(byModelCode.length, 2);
});

test('sorting by CCA descending and pagination orders and slices deterministically', () => {
  const byCcaDesc = filterAndSortProducts(CATALOG_PRODUCTS, {
    ...DEFAULT_CATALOG_FILTERS,
    sortBy: 'cca-desc',
  });
  assert.equal(byCcaDesc[0].capacityAh, 200);
  assert.equal(byCcaDesc[byCcaDesc.length - 1].capacityAh, 50);

  const page1 = paginateItems(byCcaDesc, 1, 6);
  assert.equal(page1.totalPages, 2);
  assert.equal(page1.items.length, 6);

  const page2 = paginateItems(byCcaDesc, 2, 6);
  assert.equal(page2.page, 2);
  assert.equal(page2.items.length, 3);
});

test('globalSearchSite matches brands, catalog models, knowledge articles, and downloads', () => {
  const res = globalSearchSite(
    'اکسپند',
    CATALOG_PRODUCTS,
    KNOWLEDGE_ARTICLES,
    DOWNLOAD_RESOURCES,
    BRAND_REGISTRY,
  );
  assert.ok(res.articles.length >= 1);

  const modelRes = globalSearchSite(
    'SMF57410',
    CATALOG_PRODUCTS,
    KNOWLEDGE_ARTICLES,
    DOWNLOAD_RESOURCES,
    BRAND_REGISTRY,
  );
  assert.equal(modelRes.products.length, 1);
  assert.equal(modelRes.products[0].capacityAh, 74);

  const brandRes = globalSearchSite(
    'آسا',
    CATALOG_PRODUCTS,
    KNOWLEDGE_ARTICLES,
    DOWNLOAD_RESOURCES,
    BRAND_REGISTRY,
  );
  assert.ok(brandRes.brands.some((b) => b.id === 'ASA'));
});

test('cart state transitions increment, decrement, remove, and sum units safely', () => {
  let cart = addCartItem([], 'zima-auto-60-smf56010', 1);
  assert.equal(getTotalCartUnits(cart), 1);

  cart = addCartItem(cart, 'zima-auto-60-smf56010', 2);
  assert.equal(getTotalCartUnits(cart), 3);

  cart = addCartItem(cart, 'zima-hd-150-smf65020', 1);
  assert.equal(getTotalCartUnits(cart), 4);

  cart = updateCartQty(cart, 'zima-auto-60-smf56010', 0);
  assert.equal(cart.length, 1);
  assert.equal(getTotalCartUnits(cart), 1);

  cart = removeCartItem(cart, 'zima-hd-150-smf65020');
  assert.equal(cart.length, 0);
});

test('2-mode purchase & used-battery delivery accepts all brands and never fabricates monetary quotes when officialRatePerAhToman is null', () => {
  const newOnlyMode = buildTradeInInvoiceSummary({
    ...DEFAULT_TRADE_IN_DRAFT,
    enabled: false,
    serviceMode: 'new-only',
  });
  assert.equal(newOnlyMode.tradeInAttached, false);
  assert.equal(newOnlyMode.serviceMode, 'new-only');
  assert.equal(newOnlyMode.newBatteryPriceStatus, TRADE_IN_POLICY.newBatteryPriceLabel);
  assert.equal(newOnlyMode.finalPayableStatus, TRADE_IN_POLICY.newBatteryPriceLabel);

  // Any third-party brand ("other") + trade-in with new battery + custom numeric Ah (90 Ah)
  const tradeInOtherBrand = buildTradeInInvoiceSummary({
    ...DEFAULT_TRADE_IN_DRAFT,
    enabled: true,
    serviceMode: 'trade-in-with-new',
    usedBrandSelection: 'other',
    usedCustomBrandName: 'برند متفرقه خودرو',
    oldCategory: 'motorcycle',
    oldCapacityAh: 90,
  });
  assert.equal(tradeInOtherBrand.tradeInAttached, true);
  assert.equal(tradeInOtherBrand.serviceMode, 'trade-in-with-new');
  assert.equal(tradeInOtherBrand.usedBrandSummaryFa, 'برند متفرقه خودرو');
  assert.equal(tradeInOtherBrand.usedCapacitySummaryFa, '90 Ah');
  assert.equal(tradeInOtherBrand.quoteResult.hasCalculatedAmount, false);
  assert.equal(tradeInOtherBrand.quoteResult.estimatedAmountToman, null);
  assert.equal(
    tradeInOtherBrand.tradeInCreditStatus,
    USED_BATTERY_PURCHASE_POLICY.unconfiguredQuoteLabel,
  );
  assert.equal(
    tradeInOtherBrand.finalPayableStatus,
    USED_BATTERY_PURCHASE_POLICY.payableAmountLabel,
  );
  assert.equal(tradeInOtherBrand.expertPolicyNote, USED_BATTERY_PURCHASE_POLICY.policyStatementFa);

  // Unknown brand + trade-in with new battery
  const unknownTradeIn = buildTradeInInvoiceSummary({
    ...DEFAULT_TRADE_IN_DRAFT,
    enabled: true,
    serviceMode: 'trade-in-with-new',
    usedBrandSelection: 'unknown',
    usedCustomBrandName: '',
    oldCapacityAh: 'unknown',
  });
  assert.equal(unknownTradeIn.usedBrandSummaryFa, USED_BATTERY_PURCHASE_POLICY.unknownBrandLabel);
  assert.equal(unknownTradeIn.usedCapacitySummaryFa, USED_BATTERY_PURCHASE_POLICY.unknownCapacityLabel);
  assert.equal(unknownTradeIn.quoteResult.hasCalculatedAmount, false);
  assert.equal(unknownTradeIn.finalPayableStatus, USED_BATTERY_PURCHASE_POLICY.payableAmountLabel);

  // Registered brand formatting
  assert.equal(
    formatUsedBatteryBrandLabel({
      ...DEFAULT_TRADE_IN_DRAFT,
      usedBrandSelection: 'ZIMA',
      usedCustomBrandName: '',
    }),
    'زیما (ZIMA)',
  );
});

test('evaluateUsedBatteryPurchaseQuote computes exact quote ONLY when officialRatePerAhToman is explicitly configured', () => {
  const defaultQuote = evaluateUsedBatteryPurchaseQuote(66, USED_BATTERY_PURCHASE_POLICY);
  assert.equal(defaultQuote.hasCalculatedAmount, false);
  assert.equal(defaultQuote.estimatedAmountToman, null);
  assert.equal(defaultQuote.quoteStatusFa, 'مبلغ پس از بررسی و تأیید کارشناسی تعیین می‌شود');

  const configuredPolicy = {
    ...USED_BATTERY_PURCHASE_POLICY,
    officialRatePerAhToman: 50000,
  };
  const calculatedQuote = evaluateUsedBatteryPurchaseQuote(60, configuredPolicy);
  assert.equal(calculatedQuote.hasCalculatedAmount, true);
  assert.equal(calculatedQuote.estimatedAmountToman, 3000000);

  // Unknown capacity never invents a price even when rate is configured
  const unknownCapWithRate = evaluateUsedBatteryPurchaseQuote('unknown', configuredPolicy);
  assert.equal(unknownCapWithRate.hasCalculatedAmount, false);
  assert.equal(unknownCapWithRate.estimatedAmountToman, null);
});

test('multi-brand registry supports adding new heterogeneous published and coming-soon brands without code changes', () => {
  const syntheticBrands: BrandDefinition[] = [
    ...BRAND_REGISTRY,
    {
      id: 'VOLTA',
      slug: 'volta',
      nameFa: 'ولتا',
      nameEn: 'VOLTA',
      accentHex: '#38BDF8',
      taglineFa: 'سری باتری‌های صنعتی و UPS',
      statusFa: 'کاتالوگ تست',
      publicationStatus: 'published',
      supportedCategories: ['ups'],
      catalogCount: 1,
      hasCatalogSpecs: true,
      summaryFa: 'سری نمونه برای تست چندبرندی.',
    },
    {
      id: 'NOVA',
      slug: 'nova',
      nameFa: 'نوا',
      nameEn: 'NOVA',
      accentHex: '#A78BFA',
      taglineFa: 'برند جدید در دست عرضه',
      statusFa: 'به‌زودی',
      publicationStatus: 'coming-soon',
      supportedCategories: ['motorcycle'],
      catalogCount: 0,
      hasCatalogSpecs: false,
      summaryFa: 'مشخصات هنوز منتشر نشده است.',
    },
  ];

  const syntheticProduct: BatteryProduct = {
    id: 'volta-ups-18-vrla',
    brand: 'VOLTA',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری UPS ولتا ۱۸ آمپر ساعت',
    shortTitleFa: 'ولتا ۱۸ آمپر (VRLA-18)',
    category: 'ups',
    categoryFa: 'UPS و صنعتی',
    caseType: null,
    modelCode: 'VRLA-18',
    construction: 'VRLA AGM',
    constructionFa: 'VRLA صنعتی',
    voltage: 12,
    capacityAh: 18,
    cca: null,
    terminalType: null,
    terminalLayout: null,
    holdDown: null,
    dimensions: null,
    weightKg: null,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: null,
    image: null,
    highlightsFa: ['طراحی VRLA بدون نشت'],
    faqs: [],
    customSpecs: [{ labelFa: 'نوع کاربری', value: 'Backup / UPS', ltr: true }],
  };

  const combinedProducts = [...CATALOG_PRODUCTS, syntheticProduct];

  assert.equal(getBrandById('VOLTA', syntheticBrands)?.nameFa, 'ولتا');
  assert.equal(getBrandProducts('VOLTA', combinedProducts).length, 1);

  const published = getPublishedBrands(syntheticBrands, combinedProducts);
  assert.deepEqual(
    published.map((b) => b.id),
    ['ZIMA', 'VOLTA'],
  );

  const caps = getDynamicCapacities(combinedProducts, 'VOLTA');
  assert.deepEqual(caps, [18]);

  const dims = getDynamicDimensionProfiles(combinedProducts, 'VOLTA');
  assert.deepEqual(dims, []);
  assert.equal(getProductDimensionKey(syntheticProduct), null);

  assert.equal(getBrandSkuCount('VOLTA', combinedProducts), 1);
  assert.equal(getBrandSkuCount('NOVA', combinedProducts), 0);
  assert.deepEqual(getDynamicVoltages(combinedProducts, 'VOLTA'), [12]);
  assert.deepEqual(getDynamicConstructions(combinedProducts, 'VOLTA'), ['VRLA AGM']);
  assert.deepEqual(getDynamicCaseTypes(combinedProducts, 'VOLTA'), []);
  assert.equal(getConstructionLabelFa('VRLA AGM'), 'VRLA AGM');
  assert.equal(getConstructionLabelFa('Sealed'), 'سیلد (Sealed)');

  const cats = getDynamicCategories(combinedProducts, 'VOLTA');
  assert.equal(cats.length, 1);
  assert.equal(cats[0].id, 'ups');

  const voltaAllCompat = evaluateVehicleCompatibility(
    combinedProducts,
    'صنعتی',
    'UPS',
    '۱۴۰۴',
    null,
    'VOLTA',
    'all',
    null,
    syntheticBrands,
  );
  assert.equal(voltaAllCompat.verifiedInDatabase, false);
  assert.equal(voltaAllCompat.candidateProducts.length, 1);
  assert.equal(voltaAllCompat.candidateProducts[0].id, 'volta-ups-18-vrla');

  const customSearch = filterAndSortProducts(combinedProducts, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: 'Backup',
  });
  assert.equal(customSearch.length, 1);
  assert.equal(customSearch[0].id, 'volta-ups-18-vrla');

  const globalMatch = globalSearchSite(
    'نوا',
    combinedProducts,
    KNOWLEDGE_ARTICLES,
    DOWNLOAD_RESOURCES,
    syntheticBrands,
  );
  assert.equal(globalMatch.brands[0]?.id, 'NOVA');

  const comingSoonCompat = evaluateVehicleCompatibility(
    combinedProducts,
    'ایران خودرو',
    'تارا',
    '۱۴۰۲',
    null,
    'NOVA',
    'all',
    null,
    syntheticBrands,
  );
  assert.equal(comingSoonCompat.candidateProducts.length, 0);
  assert.ok(comingSoonCompat.statusLabelFa.includes('NOVA'));
});

test('central architecture policies and warranty rules map parent company, pricing/stock, fitment, and warranty honestly', () => {
  assert.equal(PARENT_COMPANY.parentCompanyFa, 'شرکت قلب صنعت جهان');
  assert.equal(PARENT_COMPANY.businessBrandEn, 'ATA Battery');
  assert.equal(COMMERCIAL_AVAILABILITY_POLICY.defaultPriceStatus, UNAVAILABLE_LABEL);
  assert.equal(COMMERCIAL_AVAILABILITY_POLICY.defaultInventoryStatus, UNAVAILABLE_LABEL);
  assert.equal(VEHICLE_COMPATIBILITY_POLICY.verifiedFitmentDatabaseLoaded, false);
  assert.ok(WARRANTY_RULES.length >= 2);

  const zimaAuto = CATALOG_PRODUCTS.find((p) => p.id === 'zima-auto-60-smf56010');
  const zimaHeavy = CATALOG_PRODUCTS.find((p) => p.id === 'zima-hd-150-lm65010');
  assert.ok(zimaAuto && zimaHeavy);

  const autoWarrantyText = getWarrantyRuleForProduct(zimaAuto, getBrandById('ZIMA'));
  assert.ok(autoWarrantyText.includes('۱۴ ماه'));

  const heavyWarrantyText = getWarrantyRuleForProduct(zimaHeavy, getBrandById('ZIMA'));
  assert.equal(heavyWarrantyText, UNAVAILABLE_LABEL);
});

test('validation helpers validate mobile, serial, tracking codes, optional email, and attachments', () => {
  assert.equal(normalizeSearchText('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(validateIranianMobile('09123456789'), true);
  assert.equal(validateIranianMobile('۰۹۹۶۰۰۳۲۳۷۳'), true);
  assert.equal(validateIranianMobile('02112345678'), false);
  assert.equal(validateIranianMobile('12345'), false);

  assert.equal(validateSerialCode('ZIMA-1405-8821'), true);
  assert.equal(validateSerialCode('ab'), false);

  assert.equal(validateTrackingCode('ATA-14051'), true);
  assert.equal(validateTrackingCode('12'), false);

  assert.equal(validateEmailOptional(''), true);
  assert.equal(validateEmailOptional('partner@company.ir'), true);
  assert.equal(validateEmailOptional('invalid-email'), false);

  assert.equal(validateAttachmentFile({ name: 'battery.jpg', size: 102400, type: 'image/jpeg' }, 'image').valid, true);
  assert.equal(validateAttachmentFile({ name: 'script.exe', size: 1024, type: 'application/octet-stream' }, 'image').valid, false);
  assert.equal(validateAttachmentFile({ name: 'license.pdf', size: 204800, type: 'application/pdf' }, 'document').valid, true);
  assert.equal(validateAttachmentFile({ name: 'huge.png', size: 8 * 1024 * 1024, type: 'image/png' }, 'image').valid, false);
});

test('vehicle selector never fabricates compatibility or fake ASA products and supports dimensions filter', () => {
  const result = evaluateVehicleCompatibility(
    CATALOG_PRODUCTS,
    'ایران خودرو',
    'پژو ۲۰۷i',
    '۱۴۰۱ تا ۱۴۰۵',
    null,
    'ZIMA',
  );
  assert.equal(result.verifiedInDatabase, false);
  assert.equal(result.candidateProducts.length, 5);

  const manual = evaluateVehicleCompatibility(
    CATALOG_PRODUCTS,
    'ایران خودرو',
    'پژو ۲۰۷i',
    '۱۴۰۱ تا ۱۴۰۵',
    60,
    'ZIMA',
  );
  assert.equal(manual.verifiedInDatabase, false);
  assert.equal(manual.candidateProducts.length, 1);
  assert.equal(manual.candidateProducts[0].modelCode, 'SMF56010');

  const byDimensions = evaluateVehicleCompatibility(
    CATALOG_PRODUCTS,
    'ایران خودرو',
    'پژو ۲۰۷i',
    '۱۴۰۱ تا ۱۴۰۵',
    null,
    'ZIMA',
    'all',
    '513x222x202',
  );
  assert.equal(byDimensions.verifiedInDatabase, false);
  assert.equal(byDimensions.candidateProducts.length, 2);
  assert.deepEqual(
    byDimensions.candidateProducts.map((p) => p.modelCode),
    ['SMF65020', 'SMF65020'],
  );

  const asaResult = evaluateVehicleCompatibility(
    CATALOG_PRODUCTS,
    'ایران خودرو',
    'پژو ۲۰۷i',
    '۱۴۰۱ تا ۱۴۰۵',
    60,
    'ASA',
  );
  assert.equal(asaResult.verifiedInDatabase, false);
  assert.equal(asaResult.brandSelected, 'ASA');
  assert.equal(asaResult.candidateProducts.length, 0);
});

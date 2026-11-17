import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOWNLOAD_RESOURCES,
  KNOWLEDGE_ARTICLES,
  TRADE_IN_POLICY,
  UNAVAILABLE_LABEL,
  ZIMA_CATALOG,
} from '../data/catalog';
import {
  DEFAULT_CATALOG_FILTERS,
  DEFAULT_TRADE_IN_DRAFT,
  addCartItem,
  buildTradeInInvoiceSummary,
  evaluateVehicleCompatibility,
  filterAndSortProducts,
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

test('catalog preserves all 9 official ZIMA entries with unique IDs and parent/business hierarchy', () => {
  assert.equal(ZIMA_CATALOG.length, 9);

  const uniqueIds = new Set(ZIMA_CATALOG.map((p) => p.id));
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

  for (const item of ZIMA_CATALOG) {
    assert.equal(item.brand, 'ZIMA');
    assert.equal(item.parentCompany, 'شرکت قلب صنعت جهان');
    assert.equal(item.businessIdentity, 'ATA Battery');
    assert.equal(item.priceStatus, UNAVAILABLE_LABEL);
    assert.equal(item.inventoryStatus, UNAVAILABLE_LABEL);
    assert.equal(item.vehicleCompatibilityStatus, UNAVAILABLE_LABEL);
  }
});

test('filtering by brand (ZIMA vs ASA), voltage, category, construction, dimensions, capacity, and search works honestly', () => {
  const zimaAll = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    brand: 'ZIMA',
  });
  assert.equal(zimaAll.length, 9);

  const asaAll = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    brand: 'ASA',
  });
  assert.equal(asaAll.length, 0);

  const volt12 = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    voltage: 12,
  });
  assert.equal(volt12.length, 9);

  const autoOnly = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    category: 'automotive',
  });
  assert.equal(autoOnly.length, 5);

  const l3ByDimensions = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    dimensionsKey: '278x175x188',
  });
  assert.equal(l3ByDimensions.length, 2);
  assert.deepEqual(
    l3ByDimensions.map((p) => p.capacityAh),
    [66, 74],
  );
  assert.equal(getProductDimensionKey(l3ByDimensions[0]), '278x175x188');

  const heavySealed = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    category: 'heavy-duty',
    construction: 'Sealed',
  });
  assert.equal(heavySealed.length, 2);
  assert.deepEqual(
    heavySealed.map((p) => p.modelCode),
    ['SMF65020', 'SMF65020'],
  );

  const byPersianCapacity = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: '۷۴',
  });
  assert.equal(byPersianCapacity.length, 1);
  assert.equal(byPersianCapacity[0].modelCode, 'SMF57410');

  const byModelCode = filterAndSortProducts(ZIMA_CATALOG, {
    ...DEFAULT_CATALOG_FILTERS,
    searchQuery: 'LM65010',
  });
  assert.equal(byModelCode.length, 2);
});

test('sorting by CCA descending and pagination orders and slices deterministically', () => {
  const byCcaDesc = filterAndSortProducts(ZIMA_CATALOG, {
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

test('globalSearchSite matches catalog models, knowledge articles, and downloads', () => {
  const res = globalSearchSite('اکسپند', ZIMA_CATALOG, KNOWLEDGE_ARTICLES, DOWNLOAD_RESOURCES);
  assert.ok(res.articles.length >= 1);

  const modelRes = globalSearchSite('SMF57410', ZIMA_CATALOG, KNOWLEDGE_ARTICLES, DOWNLOAD_RESOURCES);
  assert.equal(modelRes.products.length, 1);
  assert.equal(modelRes.products[0].capacityAh, 74);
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

test('trade-in invoice summary never invents numeric discounts or fixed prices', () => {
  const withoutTradeIn = buildTradeInInvoiceSummary(DEFAULT_TRADE_IN_DRAFT);
  assert.equal(withoutTradeIn.tradeInAttached, false);
  assert.equal(withoutTradeIn.newBatteryPriceStatus, TRADE_IN_POLICY.newBatteryPriceLabel);
  assert.equal(withoutTradeIn.finalPayableStatus, TRADE_IN_POLICY.newBatteryPriceLabel);

  const withTradeIn = buildTradeInInvoiceSummary({
    ...DEFAULT_TRADE_IN_DRAFT,
    enabled: true,
    oldCapacityAh: 60,
  });
  assert.equal(withTradeIn.tradeInAttached, true);
  assert.equal(withTradeIn.tradeInCreditStatus, TRADE_IN_POLICY.tradeInCreditLabel);
  assert.equal(withTradeIn.finalPayableStatus, TRADE_IN_POLICY.payableAmountLabel);
  assert.equal(withTradeIn.expertPolicyNote, TRADE_IN_POLICY.expertNoteFa);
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
    ZIMA_CATALOG,
    'ایران خودرو',
    'پژو ۲۰۷i',
    '۱۴۰۱ تا ۱۴۰۵',
    null,
    'ZIMA',
  );
  assert.equal(result.verifiedInDatabase, false);
  assert.equal(result.candidateProducts.length, 5);

  const manual = evaluateVehicleCompatibility(
    ZIMA_CATALOG,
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
    ZIMA_CATALOG,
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
    ZIMA_CATALOG,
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

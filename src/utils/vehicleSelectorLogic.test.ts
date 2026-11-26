import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  DIMENSION_PROFILES,
  UNAVAILABLE_LABEL,
  type BatteryProduct,
  type BrandDefinition,
} from '../data/catalog';
import {
  evaluateSelectorFlow,
  getRelevantCapacities,
  getRelevantDimensionProfiles,
} from './vehicleSelectorLogic';

test('car vehicle selection workflow returns verified ZIMA candidates without inventing OEM fitment', () => {
  const result = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'car',
    inputMode: 'vehicle',
    brandFilter: 'ZIMA',
    makeName: 'ایران خودرو',
    modelName: 'پژو ۲۰۷i',
    yearLabel: '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
    carCategoryFilter: 'automotive',
    manualCapacityAh: null,
    manualDimensionsKey: null,
    manualConstruction: 'all',
  });

  assert.equal(result.vehicleType, 'car');
  assert.equal(result.verifiedVehicleFitment, false);
  assert.equal(result.hasVerifiedCatalogSupport, true);
  assert.equal(result.candidateProducts.length, 5);
  assert.ok(result.candidateProducts.every((p) => p.brand === 'ZIMA' && p.category === 'automotive'));
});

test('car manual selection filters by verified amperage, dimensions, and construction type', () => {
  const heavyNonSealed200 = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'car',
    inputMode: 'manual',
    brandFilter: 'ZIMA',
    makeName: 'ایران خودرو',
    modelName: 'پژو ۲۰۶',
    yearLabel: '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
    carCategoryFilter: 'all',
    manualCapacityAh: 200,
    manualDimensionsKey: '513x222x192',
    manualConstruction: 'non-Sealed',
  });

  assert.equal(heavyNonSealed200.candidateProducts.length, 1);
  assert.equal(heavyNonSealed200.candidateProducts[0].modelCode, 'LM65010');
  assert.equal(heavyNonSealed200.candidateProducts[0].construction, 'non-Sealed');

  const l3Sealed = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'car',
    inputMode: 'manual',
    brandFilter: 'ZIMA',
    makeName: 'رنو',
    modelName: 'مگان',
    yearLabel: '۱۳۹۷ تا ۱۴۰۰ (2018 - 2021)',
    carCategoryFilter: 'automotive',
    manualCapacityAh: null,
    manualDimensionsKey: '278x175x188',
    manualConstruction: 'Sealed',
  });

  assert.equal(l3Sealed.candidateProducts.length, 2);
  assert.deepEqual(
    l3Sealed.candidateProducts.map((p) => p.capacityAh),
    [66, 74],
  );
});

test('motorcycle selection workflow never invents fake motorcycle battery specs or models', () => {
  const motoVehicle = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'motorcycle',
    inputMode: 'vehicle',
    brandFilter: 'ZIMA',
    makeName: 'یاماها',
    modelName: 'آیروکس (Aerox)',
    yearLabel: '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
    carCategoryFilter: 'all',
    manualCapacityAh: null,
    manualDimensionsKey: null,
    manualConstruction: 'all',
  });

  assert.equal(motoVehicle.vehicleType, 'motorcycle');
  assert.equal(motoVehicle.hasVerifiedCatalogSupport, false);
  assert.equal(motoVehicle.candidateProducts.length, 0);
  assert.ok(motoVehicle.inquirySummaryFa.includes('موتورسیکلت'));

  const motoManual = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'motorcycle',
    inputMode: 'manual',
    brandFilter: 'all',
    makeName: 'هوندا / طرح هندا',
    modelName: 'CDI 125 / 150',
    yearLabel: '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
    carCategoryFilter: 'all',
    manualCapacityAh: 60,
    manualDimensionsKey: null,
    manualConstruction: 'Sealed',
  });

  assert.equal(motoManual.candidateProducts.length, 0);
  assert.equal(motoManual.hasVerifiedCatalogSupport, false);
});

test('ASA brand selection keeps inquiry honesty and zero fabricated models', () => {
  const asa = evaluateSelectorFlow(CATALOG_PRODUCTS, {
    vehicleType: 'car',
    inputMode: 'manual',
    brandFilter: 'ASA',
    makeName: 'ایران خودرو',
    modelName: 'تارا',
    yearLabel: '۱۴۰۱ تا ۱۴۰۵ (2022 - 2026)',
    carCategoryFilter: 'all',
    manualCapacityAh: 60,
    manualDimensionsKey: null,
    manualConstruction: 'Sealed',
  });

  assert.equal(asa.candidateProducts.length, 0);
  assert.equal(asa.hasVerifiedCatalogSupport, false);
});

test('selector flow dynamically integrates new published and coming-soon brands', () => {
  const brands: BrandDefinition[] = [
    ...BRAND_REGISTRY,
    {
      id: 'APEX',
      slug: 'apex',
      nameFa: 'اپکس',
      nameEn: 'APEX',
      accentHex: '#10B981',
      taglineFa: 'سری جدید سواری',
      statusFa: 'فعال',
      publicationStatus: 'published',
      supportedCategories: ['automotive'],
      catalogCount: 1,
      hasCatalogSpecs: true,
      summaryFa: 'محصول نمونه اپکس.',
    },
    {
      id: 'SOLAR',
      slug: 'solar',
      nameFa: 'سولار',
      nameEn: 'SOLAR',
      accentHex: '#F59E0B',
      taglineFa: 'در دست عرضه',
      statusFa: 'به‌زودی',
      publicationStatus: 'coming-soon',
      supportedCategories: ['automotive'],
      catalogCount: 0,
      hasCatalogSpecs: false,
      summaryFa: 'فاقد لیست مدل.',
    },
  ];

  const apexProduct: BatteryProduct = {
    id: 'apex-auto-65',
    brand: 'APEX',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری سواری اپکس ۶۵ آمپر',
    shortTitleFa: 'اپکس ۶۵ آمپر',
    category: 'automotive',
    categoryFa: 'سواری',
    caseType: 'L2',
    modelCode: 'APX65',
    construction: 'Sealed',
    constructionFa: 'سیلد',
    voltage: 12,
    capacityAh: 65,
    cca: 520,
    terminalType: 'T1',
    terminalLayout: '0',
    holdDown: 'B13',
    dimensions: { length: 240, width: 175, height: 188, totalHeight: 188 },
    weightKg: null,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: null,
    image: null,
    highlightsFa: [],
    faqs: [],
  };

  const products = [...CATALOG_PRODUCTS, apexProduct];

  const apexFlow = evaluateSelectorFlow(
    products,
    {
      vehicleType: 'car',
      inputMode: 'manual',
      brandFilter: 'APEX',
      makeName: 'ایران خودرو',
      modelName: 'تارا',
      yearLabel: '۱۴۰۱ تا ۱۴۰۵',
      carCategoryFilter: 'automotive',
      manualCapacityAh: 65,
      manualDimensionsKey: null,
      manualConstruction: 'Sealed',
    },
    brands,
  );
  assert.equal(apexFlow.hasVerifiedCatalogSupport, true);
  assert.equal(apexFlow.candidateProducts.length, 1);
  assert.equal(apexFlow.candidateProducts[0].id, 'apex-auto-65');

  const solarFlow = evaluateSelectorFlow(
    products,
    {
      vehicleType: 'car',
      inputMode: 'vehicle',
      brandFilter: 'SOLAR',
      makeName: 'سایپا',
      modelName: 'شاهین',
      yearLabel: '۱۴۰۱ تا ۱۴۰۵',
      carCategoryFilter: 'all',
      manualCapacityAh: null,
      manualDimensionsKey: null,
      manualConstruction: 'all',
    },
    brands,
  );
  assert.equal(solarFlow.hasVerifiedCatalogSupport, false);
  assert.equal(solarFlow.candidateProducts.length, 0);
  assert.ok(solarFlow.inquirySummaryFa.includes('SOLAR'));
});

test('relevant dimension profiles and capacities strictly match selected car category', () => {
  const autoDims = getRelevantDimensionProfiles(DIMENSION_PROFILES, 'automotive');
  assert.deepEqual(
    autoDims.map((d) => d.caseType),
    ['L2', 'L3'],
  );

  const heavyDims = getRelevantDimensionProfiles(DIMENSION_PROFILES, 'heavy-duty');
  assert.deepEqual(
    heavyDims.map((d) => d.caseType),
    ['B', 'B'],
  );

  const allDims = getRelevantDimensionProfiles(DIMENSION_PROFILES, 'all');
  assert.equal(allDims.length, DIMENSION_PROFILES.length);

  assert.deepEqual(getRelevantCapacities('automotive'), [50, 55, 60, 66, 74]);
  assert.deepEqual(getRelevantCapacities('heavy-duty'), [150, 200]);
  assert.deepEqual(getRelevantCapacities('all'), [50, 55, 60, 66, 74, 150, 200]);
});

test('motorcycle selection dynamically activates when a future published brand adds verified motorcycle SKUs', () => {
  const brands: BrandDefinition[] = [
    ...BRAND_REGISTRY,
    {
      id: 'MOTOX',
      slug: 'motox',
      nameFa: 'موتو ایکس',
      nameEn: 'MOTOX',
      accentHex: '#38BDF8',
      taglineFa: 'سری موتورسیکلت',
      statusFa: 'فعال',
      publicationStatus: 'published',
      supportedCategories: ['motorcycle'],
      catalogCount: 1,
      hasCatalogSpecs: true,
      summaryFa: 'کاتالوگ تست موتورسیکلت.',
    },
  ];

  const motoSku: BatteryProduct = {
    id: 'motox-12-9ah',
    brand: 'MOTOX',
    parentCompany: 'شرکت قلب صنعت جهان',
    businessIdentity: 'ATA Battery',
    nameFa: 'باتری موتورسیکلت موتو ایکس ۹ آمپر',
    shortTitleFa: 'موتو ایکس ۹ آمپر',
    category: 'motorcycle',
    categoryFa: 'موتورسیکلت',
    caseType: null,
    modelCode: 'YTX9',
    construction: 'AGM',
    constructionFa: 'AGM موتورسیکلت',
    voltage: 12,
    capacityAh: 9,
    cca: 135,
    terminalType: null,
    terminalLayout: null,
    holdDown: null,
    dimensions: { length: 150, width: 87, height: 105, totalHeight: 105 },
    weightKg: null,
    priceStatus: UNAVAILABLE_LABEL,
    inventoryStatus: UNAVAILABLE_LABEL,
    vehicleCompatibilityStatus: UNAVAILABLE_LABEL,
    warrantyNoteFa: null,
    image: null,
    highlightsFa: [],
    faqs: [],
  };

  const motoFlow = evaluateSelectorFlow(
    [...CATALOG_PRODUCTS, motoSku],
    {
      vehicleType: 'motorcycle',
      inputMode: 'manual',
      brandFilter: 'MOTOX',
      makeName: 'یاماها',
      modelName: 'آیروکس (Aerox)',
      yearLabel: '۱۴۰۱ تا ۱۴۰۵',
      carCategoryFilter: 'all',
      manualCapacityAh: 9,
      manualDimensionsKey: null,
      manualConstruction: 'AGM',
    },
    brands,
  );

  assert.equal(motoFlow.hasVerifiedCatalogSupport, true);
  assert.equal(motoFlow.verifiedVehicleFitment, false);
  assert.equal(motoFlow.candidateProducts.length, 1);
  assert.equal(motoFlow.candidateProducts[0].id, 'motox-12-9ah');
});


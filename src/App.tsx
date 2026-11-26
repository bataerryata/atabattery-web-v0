import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import {
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  UNAVAILABLE_LABEL,
  getBrandById,
  type BatteryProduct,
  type BrandDefinition,
} from './data/catalog';
import {
  DEFAULT_TRADE_IN_DRAFT,
  addCartItem,
  getTotalCartUnits,
  removeCartItem,
  updateCartQty,
  type CartItem,
  type CatalogFilterState,
  type TradeInDraft,
} from './utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from './utils/motionTokens';
import { CinematicIntro } from './components/CinematicIntro';
import { Navbar, type AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast } from './components/ui';

const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal })),
);
const AccountDrawer = lazy(() =>
  import('./components/AccountDrawer').then((m) => ({ default: m.AccountDrawer })),
);

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const SelectorPage = lazy(() =>
  import('./pages/SelectorPage').then((m) => ({ default: m.SelectorPage })),
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const WarrantyPage = lazy(() =>
  import('./pages/WarrantyPage').then((m) => ({ default: m.WarrantyPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const PartnershipPage = lazy(() =>
  import('./pages/PartnershipPage').then((m) => ({ default: m.PartnershipPage })),
);
const KnowledgePage = lazy(() =>
  import('./pages/KnowledgePage').then((m) => ({ default: m.KnowledgePage })),
);
const DownloadsPage = lazy(() =>
  import('./pages/DownloadsPage').then((m) => ({ default: m.DownloadsPage })),
);
const OrdersPage = lazy(() =>
  import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage })),
);

const RouteLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    aria-label="در حال بارگذاری بخش انتخاب‌شده"
    className="min-h-[55vh] flex items-center justify-center px-4"
  >
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#001325] border border-[#202D3A] text-xs text-[#C4C6CD]">
      <span
        className="h-2.5 w-2.5 rounded-full bg-[#00D2F8] shadow-[0_0_10px_#00D2F8]"
        aria-hidden="true"
      />
      <span>در حال بارگذاری...</span>
    </div>
  </div>
);

const CART_STORAGE_KEY = 'ata_zima_cart_v1';
const TRADE_IN_STORAGE_KEY = 'ata_tradein_v1';
const INTRO_SEEN_KEY = 'ata_intro_seen';

function shouldSkipIntroInitially(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1') return true;
  } catch {
    // Ignore storage restrictions
  }
  return false;
}

function parseRouteFromHash(): { page: AppRoute; productId: string } {
  const defaultProductId = CATALOG_PRODUCTS[0]?.id ?? '';
  if (typeof window === 'undefined') {
    return { page: 'home', productId: defaultProductId };
  }
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === 'home') {
    return { page: 'home', productId: defaultProductId };
  }
  if (hash.startsWith('product/')) {
    const pid = hash.slice('product/'.length);
    const exists = CATALOG_PRODUCTS.some((p) => p.id === pid);
    return { page: 'product', productId: exists ? pid : defaultProductId };
  }
  const validPages: AppRoute[] = [
    'home',
    'catalog',
    'selector',
    'cart',
    'warranty',
    'about',
    'contact',
    'partnership',
    'knowledge',
    'downloads',
    'orders',
  ];
  if (validPages.includes(hash as AppRoute)) {
    return { page: hash as AppRoute, productId: defaultProductId };
  }
  return { page: 'home', productId: defaultProductId };
}

export default function App() {
  const initial = parseRouteFromHash();
  const [showIntro, setShowIntro] = useState<boolean>(() => !shouldSkipIntroInitially());
  const [currentPage, setCurrentPage] = useState<AppRoute>(initial.page);
  const [selectedProductId, setSelectedProductId] = useState<string>(initial.productId);
  const [contactPrefill, setContactPrefill] = useState<string>('');
  const [catalogPreset, setCatalogPreset] = useState<Partial<CatalogFilterState> | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [tradeIn, setTradeIn] = useState<TradeInDraft>(() => {
    if (typeof window === 'undefined') return DEFAULT_TRADE_IN_DRAFT;
    try {
      const saved = window.localStorage.getItem(TRADE_IN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const normalizedMode =
            parsed.serviceMode === 'new-only' ? 'new-only' : 'trade-in-with-new';
          return {
            ...DEFAULT_TRADE_IN_DRAFT,
            ...parsed,
            serviceMode: normalizedMode,
          };
        }
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_TRADE_IN_DRAFT;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage error
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TRADE_IN_STORAGE_KEY, JSON.stringify(tradeIn));
    } catch {
      // Ignore storage error
    }
  }, [tradeIn]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash();
      setCurrentPage(next.page);
      setSelectedProductId(next.productId);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleCompleteIntro = () => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowIntro(true);
  };

  const handleNavigate = (page: AppRoute, productId?: string) => {
    setCurrentPage(page);
    if (productId) {
      setSelectedProductId(productId);
    }
    const nextHash = page === 'product' && productId ? `#product/${productId}` : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateCatalogPreset = (preset: Partial<CatalogFilterState>) => {
    setCatalogPreset(preset);
    handleNavigate('catalog');
  };

  const handleAddToCart = (productId: string) => {
    const product = CATALOG_PRODUCTS.find((p) => p.id === productId);
    setCart((prev) => addCartItem(prev, productId, 1));
    if (product) {
      showToast(`${product.shortTitleFa} به سبد خرید اضافه شد.`);
    }
  };

  const handleAddNewBatteryWithTradeIn = (productId: string) => {
    const product = CATALOG_PRODUCTS.find((p) => p.id === productId);
    setCart((prev) => addCartItem(prev, productId, 1));
    setTradeIn((prev) => ({
      ...prev,
      enabled: true,
      serviceMode: 'trade-in-with-new',
      targetBrand: product?.brand ?? prev.targetBrand,
      targetProductId: productId,
    }));
    if (product) {
      showToast(`${product.shortTitleFa} به همراه درخواست تعویض باتری فرسوده به سبد اضافه شد.`);
    }
    handleNavigate('cart');
  };

  const handleUpdateQty = (productId: string, nextQty: number) => {
    setCart((prev) => updateCartQty(prev, productId, nextQty));
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => removeCartItem(prev, productId));
    showToast('محصول از سبد خرید حذف شد.');
  };

  const handleClearCart = () => {
    setCart([]);
    showToast('سبد خرید خالی شد.');
  };

  const handleInquireProduct = (product: BatteryProduct) => {
    const capPart = typeof product.capacityAh === 'number' ? `، ظرفیت ${product.capacityAh} Ah` : '';
    setContactPrefill(
      `استعلام قیمت و موجودی مدل ${product.shortTitleFa} (برند ${product.brand}، کد ${product.modelCode}${capPart})`,
    );
    handleNavigate('contact');
  };

  const handleInquireBrand = (brand: BrandDefinition) => {
    setContactPrefill(
      `استعلام فهرست مدل‌ها، ظرفیت‌ها، قیمت و موجودی برند ${brand.nameFa} (${brand.nameEn})`,
    );
    handleNavigate('contact');
  };

  const handleInquireAsa = () => {
    const asa = getBrandById('ASA', BRAND_REGISTRY);
    if (asa) {
      handleInquireBrand(asa);
    } else {
      setContactPrefill(`استعلام فهرست مدل‌ها، ظرفیت‌ها، قیمت و موجودی (${UNAVAILABLE_LABEL})`);
      handleNavigate('contact');
    }
  };

  const totalCartUnits = getTotalCartUnits(cart);

  // First-visit & replay gate: keep stage exclusive during the 5s intro so video/tunnel stays 60fps
  if (showIntro) {
    return (
      <MotionConfig reducedMotion="user">
        <CinematicIntro onComplete={handleCompleteIntro} />
      </MotionConfig>
    );
  }

  const routeTransitionKey =
    currentPage === 'product' ? `product-${selectedProductId}` : currentPage;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#07111D] text-[#F2F6F8] pb-14 lg:pb-0">
        <Navbar
          currentPage={currentPage}
          cartUnits={totalCartUnits}
          onNavigate={handleNavigate}
          onNavigateCatalogPreset={handleNavigateCatalogPreset}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onInquireAsa={handleInquireAsa}
          onInquireBrand={handleInquireBrand}
        />

        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <motion.div
              key={routeTransitionKey}
              initial={prefersReducedMotion ? false : { opacity: 0.25, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: MOTION_DURATIONS.route, ease: MOTION_EASE.precision }
              }
            >
              <Suspense fallback={<RouteLoadingFallback />}>
                {currentPage === 'home' && (
                  <HomePage
                    onNavigate={handleNavigate}
                    onAddToCart={handleAddToCart}
                    onReplayIntro={handleReplayIntro}
                    onInquireAsa={handleInquireAsa}
                    onInquireBrand={handleInquireBrand}
                    tradeIn={tradeIn}
                    onChangeTradeIn={setTradeIn}
                    onAddNewBatteryWithTradeIn={handleAddNewBatteryWithTradeIn}
                  />
                )}
                {currentPage === 'catalog' && (
                  <CatalogPage
                    initialPreset={catalogPreset}
                    onConsumePreset={() => setCatalogPreset(null)}
                    onNavigate={handleNavigate}
                    onAddToCart={handleAddToCart}
                    onInquireAsa={handleInquireAsa}
                    onInquireBrand={handleInquireBrand}
                  />
                )}
                {currentPage === 'product' && (
                  <ProductDetailPage
                    productId={selectedProductId}
                    onNavigate={handleNavigate}
                    onAddToCart={handleAddToCart}
                    onInquireProduct={handleInquireProduct}
                    tradeIn={tradeIn}
                    onChangeTradeIn={setTradeIn}
                    onAddNewBatteryWithTradeIn={handleAddNewBatteryWithTradeIn}
                  />
                )}
                {currentPage === 'selector' && (
                  <SelectorPage
                    onNavigate={handleNavigate}
                    onAddToCart={handleAddToCart}
                    onInquireAsa={handleInquireAsa}
                    onInquireBrand={handleInquireBrand}
                  />
                )}
                {currentPage === 'cart' && (
                  <CartPage
                    cart={cart}
                    tradeIn={tradeIn}
                    onChangeTradeIn={setTradeIn}
                    onUpdateQty={handleUpdateQty}
                    onRemoveItem={handleRemoveItem}
                    onClearCart={handleClearCart}
                    onNavigate={handleNavigate}
                  />
                )}
                {currentPage === 'warranty' && <WarrantyPage onNavigate={handleNavigate} />}
                {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}
                {currentPage === 'contact' && (
                  <ContactPage initialSubject={contactPrefill} onNavigate={handleNavigate} />
                )}
                {currentPage === 'partnership' && <PartnershipPage onNavigate={handleNavigate} />}
                {currentPage === 'knowledge' && <KnowledgePage onNavigate={handleNavigate} />}
                {currentPage === 'downloads' && (
                  <DownloadsPage
                    onNavigate={handleNavigate}
                    onInquireAsa={handleInquireAsa}
                    onInquireBrand={handleInquireBrand}
                  />
                )}
                {currentPage === 'orders' && <OrdersPage onNavigate={handleNavigate} />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={handleNavigate} onReplayIntro={handleReplayIntro} />

        <Suspense fallback={null}>
          {searchOpen && (
            <SearchModal
              open={searchOpen}
              onClose={() => setSearchOpen(false)}
              onNavigate={handleNavigate}
              onNavigateCatalogPreset={handleNavigateCatalogPreset}
              onInquireAsa={handleInquireAsa}
              onInquireBrand={handleInquireBrand}
            />
          )}

          {accountOpen && (
            <AccountDrawer
              open={accountOpen}
              onClose={() => setAccountOpen(false)}
              cart={cart}
              tradeIn={tradeIn}
              onNavigate={handleNavigate}
            />
          )}
        </Suspense>

        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      </div>
    </MotionConfig>
  );
}

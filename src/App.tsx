import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { ZIMA_CATALOG, type BatteryProduct } from './data/catalog';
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
import { SearchModal } from './components/SearchModal';
import { AccountDrawer } from './components/AccountDrawer';
import { Toast } from './components/ui';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SelectorPage } from './pages/SelectorPage';
import { CartPage } from './pages/CartPage';
import { WarrantyPage } from './pages/WarrantyPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PartnershipPage } from './pages/PartnershipPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { DownloadsPage } from './pages/DownloadsPage';
import { OrdersPage } from './pages/OrdersPage';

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
  if (typeof window === 'undefined') {
    return { page: 'home', productId: ZIMA_CATALOG[0].id };
  }
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === 'home') {
    return { page: 'home', productId: ZIMA_CATALOG[0].id };
  }
  if (hash.startsWith('product/')) {
    const pid = hash.slice('product/'.length);
    const exists = ZIMA_CATALOG.some((p) => p.id === pid);
    return { page: 'product', productId: exists ? pid : ZIMA_CATALOG[0].id };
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
    return { page: hash as AppRoute, productId: ZIMA_CATALOG[0].id };
  }
  return { page: 'home', productId: ZIMA_CATALOG[0].id };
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
          return { ...DEFAULT_TRADE_IN_DRAFT, ...parsed };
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
    const product = ZIMA_CATALOG.find((p) => p.id === productId);
    setCart((prev) => addCartItem(prev, productId, 1));
    if (product) {
      showToast(`${product.shortTitleFa} به سبد خرید اضافه شد.`);
    }
  };

  const handleAddNewBatteryWithTradeIn = (productId: string) => {
    const product = ZIMA_CATALOG.find((p) => p.id === productId);
    setCart((prev) => addCartItem(prev, productId, 1));
    setTradeIn((prev) => ({
      ...prev,
      enabled: true,
      targetBrand: 'ZIMA',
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
    setContactPrefill(
      `استعلام قیمت و موجودی مدل ${product.shortTitleFa} (کد ${product.modelCode}، ظرفیت ${product.capacityAh} Ah)`,
    );
    handleNavigate('contact');
  };

  const handleInquireAsa = () => {
    setContactPrefill('استعلام فهرست مدل‌ها، ظرفیت‌ها، قیمت و موجودی برند آسا (ASA)');
    handleNavigate('contact');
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
              {currentPage === 'home' && (
                <HomePage
                  onNavigate={handleNavigate}
                  onAddToCart={handleAddToCart}
                  onReplayIntro={handleReplayIntro}
                  onInquireAsa={handleInquireAsa}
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
                <DownloadsPage onNavigate={handleNavigate} onInquireAsa={handleInquireAsa} />
              )}
              {currentPage === 'orders' && <OrdersPage onNavigate={handleNavigate} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={handleNavigate} onReplayIntro={handleReplayIntro} />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={handleNavigate}
          onNavigateCatalogPreset={handleNavigateCatalogPreset}
          onInquireAsa={handleInquireAsa}
        />

        <AccountDrawer
          open={accountOpen}
          onClose={() => setAccountOpen(false)}
          cart={cart}
          tradeIn={tradeIn}
          onNavigate={handleNavigate}
        />

        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      </div>
    </MotionConfig>
  );
}

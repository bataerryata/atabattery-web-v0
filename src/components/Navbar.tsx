import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  BatteryCharging,
  BookOpen,
  ChevronDown,
  FileDown,
  Handshake,
  Home,
  Menu,
  PackageSearch,
  PhoneCall,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  UserCircle2,
} from 'lucide-react';
import {
  ASSETS,
  BRAND_REGISTRY,
  CATALOG_PRODUCTS,
  getBrandCodeSummary,
  getBrandProducts,
  getDynamicCapacities,
  getDynamicCategories,
  getDynamicDimensionProfiles,
  getPublishedBrands,
  type BrandDefinition,
} from '../data/catalog';
import type { CatalogFilterState } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { AnnouncementBar } from './ui/AnnouncementBar';
import { Drawer } from './ui/Drawer';
import { AtaLogoMark, BrandWordmark } from './BrandMarks';

export type AppRoute =
  | 'home'
  | 'catalog'
  | 'product'
  | 'selector'
  | 'cart'
  | 'warranty'
  | 'about'
  | 'contact'
  | 'partnership'
  | 'knowledge'
  | 'downloads'
  | 'orders';

interface NavbarProps {
  currentPage: AppRoute;
  cartUnits: number;
  onNavigate: (page: AppRoute, productId?: string) => void;
  onNavigateCatalogPreset?: (preset: Partial<CatalogFilterState>) => void;
  onOpenSearch?: () => void;
  onOpenAccount?: () => void;
  onInquireAsa?: () => void;
  onInquireBrand?: (brand: BrandDefinition) => void;
}

interface ServiceMenuItem {
  id: AppRoute;
  label: string;
  desc: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SERVICE_GROUPS: {
  title: string;
  items: ServiceMenuItem[];
}[] = [
  {
    title: 'خدمات مشتریان و پیگیری',
    items: [
      {
        id: 'warranty',
        label: 'گارانتی و استعلام سریال',
        desc: '۱۴ ماه ضمانت تعویض سری سواری زیما · فرم بررسی فرمت سریال (پیش‌نمایش فرانت‌اند)',
        badge: 'نیازمند اتصال سرور برای تایید برخط',
        icon: ShieldCheck,
      },
      {
        id: 'orders',
        label: 'پیگیری سفارش',
        desc: 'مشاهده مراحل پردازش و فرم بررسی فرمت کد پیگیری سفارش',
        badge: 'نیازمند اتصال سامانه سرور',
        icon: Truck,
      },
    ],
  },
  {
    title: 'دانش فنی و مستندات',
    items: [
      {
        id: 'knowledge',
        label: 'مرکز دانش فنی و نگهداری',
        desc: 'فناوری صفحات اکسپند سرب-کلسیم، شاخص CCA و راهنمای انتخاب و نگهداری فصلی',
        icon: BookOpen,
      },
      {
        id: 'downloads',
        label: 'دانلود کاتالوگ و فایل‌های فنی',
        desc: 'دریافت کاتالوگ رسمی PDF شرکت قلب صنعت جهان و جداول مشخصات زیما',
        icon: FileDown,
      },
    ],
  },
  {
    title: 'فروش، استعلام و همکاری تجاری',
    items: [
      {
        id: 'contact',
        label: 'استعلام قیمت و موجودی',
        desc: `ارتباط مستقیم با واحد فروش برای قیمت روز، موجودی و مشاوره تخصصی برندهای ${getBrandCodeSummary(BRAND_REGISTRY)}`,
        icon: PhoneCall,
      },
      {
        id: 'partnership',
        label: 'درخواست همکاری تجاری / نمایندگی',
        desc: 'ثبت درخواست اخذ عاملیت فروش، خرید عمده و تامین ناوگان‌های سازمانی',
        icon: Handshake,
      },
    ],
  },
];

const ALL_SERVICE_LINKS: ServiceMenuItem[] = SERVICE_GROUPS.flatMap((group) => group.items);

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  cartUnits,
  onNavigate,
  onNavigateCatalogPreset,
  onOpenSearch,
  onOpenAccount,
  onInquireAsa,
  onInquireBrand,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(true);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<'products' | 'services' | null>(null);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const hoverOpenedAtRef = useRef<number>(0);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleCloseMenu = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDesktopMenu(null);
      closeTimerRef.current = null;
    }, 150);
  };

  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    cancelCloseTimer();
    setOpenDesktopMenu(null);
    setMobileOpen(false);
  }, [currentPage]);

  useEffect(() => {
    if (!openDesktopMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelCloseTimer();
        setOpenDesktopMenu(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        cancelCloseTimer();
        setOpenDesktopMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openDesktopMenu]);

  const handleDesktopMenuHover = (menu: 'products' | 'services') => {
    cancelCloseTimer();
    if (openDesktopMenu !== menu) {
      hoverOpenedAtRef.current = Date.now();
      setOpenDesktopMenu(menu);
    }
  };

  const handleDesktopMenuClick = (menu: 'products' | 'services') => {
    cancelCloseTimer();
    setOpenDesktopMenu((prev) => {
      if (prev === menu) {
        if (Date.now() - hoverOpenedAtRef.current < 450) {
          return menu;
        }
        return null;
      }
      return menu;
    });
  };

  const handleNav = (page: AppRoute) => {
    cancelCloseTimer();
    setMobileOpen(false);
    setOpenDesktopMenu(null);
    onNavigate(page);
  };

  const handlePreset = (preset: Partial<CatalogFilterState>) => {
    cancelCloseTimer();
    setMobileOpen(false);
    setOpenDesktopMenu(null);
    if (onNavigateCatalogPreset) {
      onNavigateCatalogPreset(preset);
    } else {
      onNavigate('catalog');
    }
  };

  const handleBrandDirectInquiry = (brand: BrandDefinition) => {
    cancelCloseTimer();
    setMobileOpen(false);
    setOpenDesktopMenu(null);
    if (onInquireBrand) {
      onInquireBrand(brand);
    } else if (brand.id === 'ASA' && onInquireAsa) {
      onInquireAsa();
    } else {
      onNavigate('contact');
    }
  };

  const publishedBrands = getPublishedBrands(BRAND_REGISTRY, CATALOG_PRODUCTS);
  const primaryPublishedBrandId = publishedBrands[0]?.id ?? 'all';
  const allCapacities = getDynamicCapacities(CATALOG_PRODUCTS);
  const allDimensions = getDynamicDimensionProfiles(CATALOG_PRODUCTS);
  const allCategories = getDynamicCategories(CATALOG_PRODUCTS);
  const brandCodeSummary = getBrandCodeSummary(BRAND_REGISTRY);

  const isTransparentHeroHeader = currentPage === 'home' && !scrolled && !openDesktopMenu;
  const isServicesRouteActive = ['warranty', 'orders', 'knowledge', 'downloads'].includes(
    currentPage,
  );
  const isProductsRouteActive = currentPage === 'catalog' || currentPage === 'product';

  const navUnderlineTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision };

  const megaMenuTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision };

  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar
          visible={announcementVisible}
          onDismiss={() => setAnnouncementVisible(false)}
          onAction={() => handlePreset({ brand: primaryPublishedBrandId })}
        />

        <header
          ref={headerRef}
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseMenu}
          className={`relative transition-colors duration-200 ${
            isTransparentHeroHeader
              ? 'bg-[#030B14]/76 backdrop-blur-md border-b border-[rgba(0,210,248,0.12)]'
              : 'ata-glass-header'
          }`}
        >
          {/* Main Bar */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-2 xl:gap-4">
            {/* Zone 1: Integrated Transparent Official ATA Brand Signature */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] rounded-md py-1 px-0.5 transition-opacity hover:opacity-90 shrink-0"
              aria-label="صفحه اصلی آتا باتری"
            >
              <AtaLogoMark size="header" surface="transparent" />
            </button>

            {/* Zone 2: Primary Desktop Navigation */}
            <nav aria-label="منوی اصلی" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
              <button
                type="button"
                onClick={() => handleNav('home')}
                onMouseEnter={() => scheduleCloseMenu()}
                className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'home' ? 'text-[#00D2F8]' : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>خانه</span>
                {currentPage === 'home' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={navUnderlineTransition}
                    className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {/* Products Mega Menu Trigger */}
              <div
                className="relative"
                onMouseEnter={() => handleDesktopMenuHover('products')}
              >
                <button
                  type="button"
                  data-testid="nav-products-trigger"
                  aria-expanded={openDesktopMenu === 'products'}
                  aria-haspopup="true"
                  onClick={() => handleDesktopMenuClick('products')}
                  className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                    isProductsRouteActive || openDesktopMenu === 'products'
                      ? 'text-[#00D2F8]'
                      : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                  }`}
                >
                  <span>محصولات</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openDesktopMenu === 'products' ? 'rotate-180 text-[#00D2F8]' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {isProductsRouteActive && (
                    <motion.span
                      layoutId="ata-desktop-nav-active"
                      transition={navUnderlineTransition}
                      className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleNav('selector')}
                onMouseEnter={() => scheduleCloseMenu()}
                className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'selector'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>انتخابگر هوشمند</span>
                {currentPage === 'selector' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={navUnderlineTransition}
                    className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {/* Services Mega Menu Trigger */}
              <div
                className="relative"
                onMouseEnter={() => handleDesktopMenuHover('services')}
              >
                <button
                  type="button"
                  data-testid="nav-services-trigger"
                  aria-expanded={openDesktopMenu === 'services'}
                  aria-haspopup="true"
                  onClick={() => handleDesktopMenuClick('services')}
                  className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                    isServicesRouteActive || openDesktopMenu === 'services'
                      ? 'text-[#00D2F8]'
                      : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                  }`}
                >
                  <span>خدمات</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openDesktopMenu === 'services' ? 'rotate-180 text-[#00D2F8]' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {isServicesRouteActive && (
                    <motion.span
                      layoutId="ata-desktop-nav-active"
                      transition={navUnderlineTransition}
                      className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleNav('partnership')}
                onMouseEnter={() => scheduleCloseMenu()}
                className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'partnership'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>همکاری تجاری</span>
                {currentPage === 'partnership' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={navUnderlineTransition}
                    className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNav('about')}
                onMouseEnter={() => scheduleCloseMenu()}
                className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'about'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>درباره ما</span>
                {currentPage === 'about' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={navUnderlineTransition}
                    className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNav('contact')}
                onMouseEnter={() => scheduleCloseMenu()}
                className={`relative px-2 xl:px-3 py-2 rounded-md text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'contact'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>تماس با ما</span>
                {currentPage === 'contact' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={navUnderlineTransition}
                    className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </nav>

            {/* Zone 3: Search, Account, Cart & Primary Action */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {onOpenSearch && (
                <button
                  type="button"
                  data-testid="open-search-modal"
                  onClick={onOpenSearch}
                  aria-label="جستجو در کاتالوگ و سایت"
                  className="min-h-[38px] min-w-[38px] rounded-md bg-[#07111D]/80 border border-[rgba(0,210,248,0.14)] hover:border-[#00D2F8]/60 text-[#C4C6CD] hover:text-[#00D2F8] flex items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {onOpenAccount && (
                <button
                  type="button"
                  data-testid="open-account-drawer"
                  onClick={onOpenAccount}
                  aria-label="حساب کاربری و پیش‌نویس‌های من"
                  className="hidden sm:flex min-h-[38px] min-w-[38px] rounded-md bg-[#07111D]/80 border border-[rgba(0,210,248,0.14)] hover:border-[#00D2F8]/60 text-[#C4C6CD] hover:text-[#00D2F8] items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleNav('cart')}
                aria-label={`سبد خرید (${cartUnits} عدد)`}
                className="relative min-h-[38px] min-w-[38px] px-2.5 rounded-md bg-[#07111D]/80 border border-[rgba(0,210,248,0.14)] hover:border-[#00D2F8]/60 text-[#F2F6F8] flex items-center justify-center gap-1.5 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <ShoppingBag className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                <motion.span
                  key={cartUnits}
                  initial={prefersReducedMotion ? false : { scale: 1.2 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }}
                  data-testid="cart-badge-count"
                  className="font-spec text-xs font-bold tabular-nums text-[#F2F6F8]"
                >
                  {cartUnits}
                </motion.span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('selector')}
                className="hidden xl:inline-flex items-center justify-center min-h-[38px] px-3.5 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold whitespace-nowrap shrink-0 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
              >
                انتخاب باتری خودرو
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-label="باز کردن منوی ناوبری"
                className="lg:hidden min-h-[38px] min-w-[38px] rounded-md bg-[#07111D]/80 border border-[rgba(0,210,248,0.14)] text-[#F2F6F8] flex items-center justify-center hover:border-[#00D2F8]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* FULL-WIDTH DESKTOP PRODUCTS MEGA MENU */}
          <AnimatePresence>
            {openDesktopMenu === 'products' && (
              <motion.div
                data-testid="products-mega-menu"
                onMouseEnter={cancelCloseTimer}
                initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={megaMenuTransition}
                className="hidden lg:block absolute inset-x-0 top-full border-t border-b border-[rgba(0,210,248,0.16)] bg-[#030B14]/[0.985] backdrop-blur-2xl shadow-[0_28px_70px_rgba(0,0,0,0.86)] z-50"
              >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 grid grid-cols-12 gap-6 items-stretch">
                  {/* Area A: Independent Product Brands from BRAND_REGISTRY */}
                  <div className="col-span-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[#202D3A]/80 pb-2">
                      <span className="text-xs font-bold text-[#F2F6F8]">برندهای مستقل تولیدی</span>
                      <span className="text-[11px] text-[#8294A6]">شرکت قلب صنعت جهان</span>
                    </div>

                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-0.5">
                      {BRAND_REGISTRY.map((brand) => {
                        const brandProducts = getBrandProducts(brand.id, CATALOG_PRODUCTS);
                        const hasPublishedCatalog =
                          brand.publicationStatus === 'published' && brandProducts.length > 0;
                        const previewImage =
                          brandProducts.find((p) => Boolean(p.image))?.image ??
                          ASSETS.automotiveBattery;

                        if (hasPublishedCatalog) {
                          return (
                            <button
                              key={brand.id}
                              type="button"
                              onClick={() =>
                                handlePreset({
                                  brand: brand.id,
                                  category: 'all',
                                  capacityAh: 'all',
                                })
                              }
                              className="w-full p-3.5 rounded-xl bg-[#07111D]/90 border border-[#202D3A] hover:border-[#00D2F8]/50 hover:bg-[#0D1B2A]/90 text-right transition-colors flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                            >
                              <img
                                src={previewImage}
                                alt={`باتری برند ${brand.nameFa} (${brand.nameEn})`}
                                className="h-14 w-16 rounded-lg object-cover border border-[#202D3A] shrink-0"
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#F2F6F8]">
                                    {brand.nameFa} · {brand.nameEn}
                                  </span>
                                  <BrandWordmark brand={brand} size="sm" />
                                </div>
                                <p className="text-[11px] text-[#8294A6] leading-relaxed">
                                  {brandProducts.length} مدل رسمی · {brand.taglineFa}
                                </p>
                              </div>
                            </button>
                          );
                        }

                        return (
                          <div
                            key={brand.id}
                            className="p-3.5 rounded-xl bg-[#07111D]/90 border border-[#202D3A] transition-colors space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#F2F6F8]">
                                  {brand.nameFa} · {brand.nameEn}
                                </span>
                                <span
                                  className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                                  style={{
                                    color: brand.accentHex,
                                    backgroundColor: `${brand.accentHex}1A`,
                                    borderColor: `${brand.accentHex}40`,
                                  }}
                                >
                                  {brand.publicationStatus === 'coming-soon'
                                    ? 'به‌زودی'
                                    : 'نیازمند استعلام'}
                                </span>
                              </div>
                              <BrandWordmark brand={brand} size="sm" />
                            </div>
                            <p className="text-[11px] text-[#8294A6] leading-relaxed">
                              {brand.taglineFa}؛ جزئیات مدل‌ها و مشخصات فنی از طریق واحد فروش استعلام
                              می‌شود.
                            </p>
                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handlePreset({ brand: brand.id })}
                                className="px-2.5 py-1 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#D4AF37]/60 text-[11px] font-semibold text-[#F2F6F8] transition-colors"
                              >
                                مشاهده صفحه {brand.nameEn}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBrandDirectInquiry(brand)}
                                style={{ backgroundColor: brand.accentHex }}
                                className="px-2.5 py-1 rounded hover:opacity-90 text-[#001325] text-[11px] font-bold transition-opacity"
                              >
                                استعلام مستقیم
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Area B: Product Discovery & Real Catalog Presets */}
                  <div className="col-span-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#202D3A]/80 pb-2">
                        <span className="text-xs font-bold text-[#F2F6F8]">کشف و فیلتر محصولات</span>
                        <span className="text-[11px] text-[#00D2F8]">متصل به فیلترهای کاتالوگ</span>
                      </div>

                      {/* Primary Discovery Links */}
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handlePreset({
                              brand: 'all',
                              category: 'all',
                              capacityAh: 'all',
                              construction: 'all',
                              dimensionsKey: 'all',
                            })
                          }
                          className="p-2.5 rounded-lg bg-[#07111D]/90 border border-[#202D3A] hover:border-[#00D2F8]/55 hover:bg-[#0D1B2A] text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                        >
                          <span className="block text-xs font-bold text-[#00D2F8]">
                            مشاهده کاتالوگ محصولات
                          </span>
                          <span className="block text-[10px] text-[#8294A6] mt-0.5">
                            نمای کامل {brandCodeSummary}
                          </span>
                        </button>

                        {BRAND_REGISTRY.map((brand) => {
                          const count = getBrandProducts(brand.id, CATALOG_PRODUCTS).length;
                          const isPub = brand.publicationStatus === 'published' && count > 0;
                          return (
                            <button
                              key={brand.id}
                              type="button"
                              onClick={() =>
                                handlePreset({
                                  brand: brand.id,
                                  category: 'all',
                                  capacityAh: 'all',
                                  construction: 'all',
                                  dimensionsKey: 'all',
                                })
                              }
                              className="p-2.5 rounded-lg bg-[#07111D]/90 border border-[#202D3A] hover:border-[#00D2F8]/55 hover:bg-[#0D1B2A] text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                            >
                              <span
                                className="block text-xs font-bold"
                                style={{ color: isPub ? '#F2F6F8' : brand.accentHex }}
                              >
                                {isPub ? `باتری‌های ${brand.nameFa}` : `${brand.nameFa} / استعلام`}
                              </span>
                              <span className="block text-[10px] text-[#8294A6] mt-0.5">
                                {isPub ? `${count} مدل رسمی کاتالوگ` : 'دریافت مشخصات از فروش'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Filter by Battery Type & Construction */}
                      <div className="space-y-1.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#C4C6CD]">
                          <BatteryCharging className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
                          <span>فیلتر بر اساس نوع باتری:</span>
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {allCategories.slice(0, 2).map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() =>
                                handlePreset({
                                  brand: 'all',
                                  category: cat.id,
                                  construction: 'all',
                                  capacityAh: 'all',
                                  dimensionsKey: 'all',
                                })
                              }
                              className="px-2.5 py-1.5 rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8]/60 hover:bg-[#0D1B2A] text-[11px] font-semibold text-[#F2F6F8] transition-colors"
                            >
                              {cat.shortLabelFa}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              handlePreset({
                                brand: 'all',
                                category: 'all',
                                construction: 'Sealed',
                                capacityAh: 'all',
                                dimensionsKey: 'all',
                              })
                            }
                            className="px-2.5 py-1.5 rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8]/60 hover:bg-[#0D1B2A] text-[11px] font-semibold text-[#F2F6F8] transition-colors"
                          >
                            سیلد (SMF)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handlePreset({
                                brand: 'all',
                                category: 'all',
                                construction: 'non-Sealed',
                                capacityAh: 'all',
                                dimensionsKey: 'all',
                              })
                            }
                            className="px-2.5 py-1.5 rounded-md bg-[#07111D] border border-[#202D3A] hover:border-[#00D2F8]/60 hover:bg-[#0D1B2A] text-[11px] font-semibold text-[#F2F6F8] transition-colors"
                          >
                            غیرسیلد
                          </button>
                        </div>
                      </div>

                      {/* Filter by Capacity Ah */}
                      {allCapacities.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-semibold text-[#C4C6CD]">
                            فیلتر بر اساس ظرفیت آمپرساعت:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {allCapacities.map((cap) => (
                              <button
                                key={cap}
                                type="button"
                                dir="ltr"
                                onClick={() =>
                                  handlePreset({
                                    brand: 'all',
                                    category: 'all',
                                    construction: 'all',
                                    dimensionsKey: 'all',
                                    capacityAh: cap,
                                  })
                                }
                                className="px-2.5 py-1 rounded-md border border-[#202D3A] bg-[#07111D] hover:border-[#00D2F8] hover:bg-[#0D1B2A] font-spec text-[11px] font-bold text-[#F2F6F8] transition-colors"
                              >
                                {cap} Ah
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Filter by Dimensions */}
                      {allDimensions.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#C4C6CD]">
                            <Ruler className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
                            <span>فیلتر بر اساس ابعاد (mm):</span>
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {allDimensions.map((dim) => (
                              <button
                                key={dim.key}
                                type="button"
                                onClick={() =>
                                  handlePreset({
                                    brand: 'all',
                                    category: 'all',
                                    construction: 'all',
                                    capacityAh: 'all',
                                    dimensionsKey: dim.key,
                                  })
                                }
                                className="px-2.5 py-1.5 rounded-md border border-[#202D3A] bg-[#07111D] hover:border-[#00D2F8]/60 hover:bg-[#0D1B2A] text-right transition-colors flex items-center justify-between gap-2"
                              >
                                <span className="font-spec text-[11px] font-bold text-[#00D2F8]" dir="ltr">
                                  {dim.caseType}
                                </span>
                                <span className="font-spec text-[10px] text-[#C4C6CD]" dir="ltr">
                                  {dim.dimensionsMm}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Area C: Smart Discovery Feature Panel */}
                  <div className="col-span-3 rounded-xl bg-gradient-to-b from-[#071525] to-[#040D18] border border-[rgba(0,210,248,0.22)] p-4 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="relative h-24 rounded-lg overflow-hidden border border-[#202D3A] bg-[#030B14]">
                        <img
                          src={ASSETS.selectorCar}
                          alt="نمایش خودروی هوشمند آتا باتری"
                          className="h-full w-full object-cover object-center opacity-85"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#040D18] via-transparent to-transparent"
                        />
                        <span className="absolute bottom-2 right-2.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#00D2F8]">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>دستیار تطبیق فنی</span>
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-[#F2F6F8]">
                          انتخاب هوشمند باتری خودرو
                        </h3>
                        <p className="text-xs text-[#C4C6CD] leading-relaxed">
                          باتری سازگار با خودروی خود را با انتخاب مدل و سال خودرو پیدا کنید.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleNav('selector')}
                      className="w-full min-h-[40px] px-4 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center justify-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
                    >
                      <span>شروع انتخاب</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FULL-WIDTH DESKTOP SERVICES MEGA MENU */}
          <AnimatePresence>
            {openDesktopMenu === 'services' && (
              <motion.div
                data-testid="services-mega-menu"
                onMouseEnter={cancelCloseTimer}
                initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={megaMenuTransition}
                className="hidden lg:block absolute inset-x-0 top-full border-t border-b border-[rgba(0,210,248,0.16)] bg-[#030B14]/[0.985] backdrop-blur-2xl shadow-[0_28px_70px_rgba(0,0,0,0.86)] z-50"
              >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 grid grid-cols-12 gap-6 items-start">
                  {SERVICE_GROUPS.map((group) => (
                    <div key={group.title} className="col-span-4 space-y-3">
                      <div className="border-b border-[#202D3A]/80 pb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#F2F6F8]">{group.title}</span>
                      </div>
                      <div className="space-y-2.5">
                        {group.items.map((svc) => {
                          const Icon = svc.icon;
                          const isActive = currentPage === svc.id;
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => handleNav(svc.id)}
                              className={`w-full p-3.5 rounded-xl border text-right transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                                isActive
                                  ? 'bg-[#0D1B2A] border-[#00D2F8]/55'
                                  : 'bg-[#07111D]/90 border-[#202D3A] hover:border-[#00D2F8]/45 hover:bg-[#0D1B2A]/85'
                              }`}
                            >
                              <div className="h-9 w-9 rounded-lg bg-[#001325] border border-[#202D3A] flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                              </div>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="text-xs font-bold text-[#F2F6F8]">
                                    {svc.label}
                                  </span>
                                  {svc.badge && (
                                    <span className="text-[10px] font-medium text-[#D4AF37]">
                                      {svc.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#8294A6] leading-relaxed">
                                  {svc.desc}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>

      {/* Mobile Expandable Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        side="right"
        title="منوی ناوبری آتا باتری"
        headerSlot={<AtaLogoMark size="header" surface="transparent" />}
        testId="mobile-navigation-drawer"
      >
        <div className="space-y-4">
          {/* Quick Search, Account & Cart Access */}
          <div className="grid grid-cols-3 gap-2">
            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSearch();
                }}
                className="min-h-[44px] px-2.5 py-2 rounded-lg bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8]/50 text-[#C4C6CD] hover:text-[#F2F6F8] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold"
              >
                <Search className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                <span>جستجو</span>
              </button>
            )}

            {onOpenAccount && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAccount();
                }}
                className="min-h-[44px] px-2.5 py-2 rounded-lg bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8]/50 text-[#C4C6CD] hover:text-[#F2F6F8] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold"
              >
                <UserCircle2 className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                <span>حساب من</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNav('cart')}
              className="min-h-[44px] px-2.5 py-2 rounded-lg bg-[#001325] border border-[#202D3A] hover:border-[#00D2F8]/50 text-[#F2F6F8] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold"
            >
              <ShoppingBag className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
              <span>سبد ({cartUnits})</span>
            </button>
          </div>

          <nav aria-label="منوی موبایل" className="space-y-2 text-sm">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg text-right font-medium flex items-center justify-between transition-colors ${
                currentPage === 'home'
                  ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                  : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
              }`}
            >
              <span>خانه</span>
            </button>

            {/* Expandable Products Section driven by BRAND_REGISTRY */}
            <div className="rounded-xl border border-[#202D3A] bg-[#001325]/60 overflow-hidden">
              <button
                type="button"
                aria-expanded={mobileProductsExpanded}
                onClick={() => setMobileProductsExpanded((v) => !v)}
                className="w-full min-h-[46px] px-3.5 py-2.5 text-right font-semibold text-[#F2F6F8] flex items-center justify-between"
              >
                <span>محصولات ({brandCodeSummary})</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    mobileProductsExpanded ? 'rotate-180 text-[#00D2F8]' : 'text-[#8294A6]'
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {mobileProductsExpanded && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 space-y-2.5 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          handlePreset({
                            brand: 'all',
                            category: 'all',
                            capacityAh: 'all',
                            construction: 'all',
                            dimensionsKey: 'all',
                          })
                        }
                        className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#0D1B2A] border border-[#00D2F8]/35 text-[#00D2F8] font-bold text-right flex items-center justify-between"
                      >
                        <span>مشاهده کاتالوگ کامل محصولات</span>
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {BRAND_REGISTRY.map((brand) => {
                        const brandProducts = getBrandProducts(brand.id, CATALOG_PRODUCTS);
                        const isPublished =
                          brand.publicationStatus === 'published' && brandProducts.length > 0;
                        const brandCategories = isPublished
                          ? getDynamicCategories(CATALOG_PRODUCTS, brand.id)
                          : [];

                        return (
                          <div
                            key={brand.id}
                            className="p-2.5 rounded-lg bg-[#07111D] border space-y-1.5"
                            style={{ borderColor: `${brand.accentHex}45` }}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className="font-bold"
                                style={{ color: isPublished ? '#F2F6F8' : brand.accentHex }}
                              >
                                برند {brand.nameFa} ({brand.nameEn})
                              </span>
                              <BrandWordmark brand={brand} size="sm" />
                            </div>

                            {isPublished ? (
                              <div className="grid grid-cols-1 gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handlePreset({ brand: brand.id, category: 'all' })}
                                  className="w-full min-h-[40px] px-3 py-2 rounded bg-[#0D1B2A] text-[#F2F6F8] font-semibold text-right"
                                >
                                  همه باتری‌های {brand.nameFa} ({brandProducts.length} مدل)
                                </button>
                                {brandCategories.map((cat) => (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() =>
                                      handlePreset({ brand: brand.id, category: cat.id })
                                    }
                                    className="w-full min-h-[40px] px-3 py-2 rounded bg-[#0D1B2A] text-[#C4C6CD] text-right"
                                  >
                                    سری {cat.shortLabelFa} {brand.nameFa}
                                    {cat.rangeHintFa ? ` (${cat.rangeHintFa})` : ''}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handlePreset({ brand: brand.id })}
                                style={{ color: brand.accentHex }}
                                className="w-full min-h-[40px] px-3 py-2 rounded bg-[#0D1B2A] font-semibold text-right"
                              >
                                مشاهده وضعیت {brand.nameFa} / استعلام مدل‌ها
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => handleNav('selector')}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg text-right font-medium flex items-center justify-between transition-colors ${
                currentPage === 'selector'
                  ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                  : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
              }`}
            >
              <span>انتخابگر هوشمند باتری خودرو</span>
            </button>

            {/* Expandable Services Section */}
            <div className="rounded-xl border border-[#202D3A] bg-[#001325]/60 overflow-hidden">
              <button
                type="button"
                aria-expanded={mobileServicesExpanded}
                onClick={() => setMobileServicesExpanded((v) => !v)}
                className="w-full min-h-[46px] px-3.5 py-2.5 text-right font-semibold text-[#F2F6F8] flex items-center justify-between"
              >
                <span>خدمات، دانش فنی و مستندات</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    mobileServicesExpanded ? 'rotate-180 text-[#00D2F8]' : 'text-[#8294A6]'
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {mobileServicesExpanded && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 space-y-1.5 text-xs">
                      {ALL_SERVICE_LINKS.map((svc) => (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => handleNav(svc.id)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#07111D] text-[#C4C6CD] hover:text-[#00D2F8] text-right block"
                        >
                          <span className="block font-semibold text-[#F2F6F8]">{svc.label}</span>
                          {svc.badge && (
                            <span className="block text-[10px] text-[#D4AF37] mt-0.5">
                              {svc.badge}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => handleNav('partnership')}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg text-right font-medium transition-colors ${
                currentPage === 'partnership'
                  ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                  : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
              }`}
            >
              همکاری تجاری و نمایندگی
            </button>

            <button
              type="button"
              onClick={() => handleNav('about')}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg text-right font-medium transition-colors ${
                currentPage === 'about'
                  ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                  : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
              }`}
            >
              درباره ما
            </button>

            <button
              type="button"
              onClick={() => handleNav('contact')}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg text-right font-medium transition-colors ${
                currentPage === 'contact'
                  ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                  : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
              }`}
            >
              تماس با ما
            </button>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleNav('selector')}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center justify-center gap-2 ata-btn-press"
              >
                <span>شروع انتخاب هوشمند باتری</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      </Drawer>

      {/* Compact Mobile Bottom Navigation Bar */}
      <nav
        aria-label="ناوبری سریع موبایل"
        data-testid="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#030B14]/95 backdrop-blur-lg border-t border-[rgba(0,210,248,0.12)] grid grid-cols-5"
      >
        <button
          type="button"
          onClick={() => handleNav('home')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            currentPage === 'home' ? 'text-[#00D2F8]' : 'text-[#8294A6]'
          }`}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>خانه</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('catalog')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            isProductsRouteActive ? 'text-[#00D2F8]' : 'text-[#8294A6]'
          }`}
        >
          <PackageSearch className="h-4 w-4" aria-hidden="true" />
          <span>محصولات</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('selector')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            currentPage === 'selector' ? 'text-[#00D2F8]' : 'text-[#8294A6]'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>انتخابگر</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('cart')}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            currentPage === 'cart' ? 'text-[#00D2F8]' : 'text-[#8294A6]'
          }`}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>سبد ({cartUnits})</span>
        </button>

        <button
          type="button"
          onClick={() => (onOpenAccount ? onOpenAccount() : handleNav('orders'))}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            currentPage === 'orders' ? 'text-[#00D2F8]' : 'text-[#8294A6]'
          }`}
        >
          <UserCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>حساب</span>
        </button>
      </nav>
    </>
  );
};

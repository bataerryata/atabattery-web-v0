import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  Home,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserCircle2,
} from 'lucide-react';
import { CATALOG_CAPACITIES } from '../data/catalog';
import type { CatalogFilterState } from '../utils/catalogLogic';
import { MOTION_DURATIONS, MOTION_EASE } from '../utils/motionTokens';
import { AnnouncementBar } from './ui/AnnouncementBar';
import { Drawer } from './ui/Drawer';
import { AtaLogoMark, AsaWordmark, ZimaWordmark } from './BrandMarks';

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
}

const SERVICE_LINKS: { id: AppRoute; label: string; desc: string }[] = [
  { id: 'warranty', label: 'گارانتی و استعلام سریال', desc: '۱۴ ماه ضمانت سواری زیما و فرم بررسی' },
  { id: 'orders', label: 'پیگیری وضعیت سفارش', desc: 'بررسی کد پیگیری (نیازمند اتصال سرور)' },
  { id: 'knowledge', label: 'مرکز دانش فنی و نگهداری', desc: 'صفحات اکسپند، راهنمای انتخاب و عیب‌یابی' },
  { id: 'downloads', label: 'مرکز دانلود و کاتالوگ PDF', desc: 'کاتالوگ رسمی قلب صنعت جهان و دیتاشیت‌ها' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  cartUnits,
  onNavigate,
  onNavigateCatalogPreset,
  onOpenSearch,
  onOpenAccount,
  onInquireAsa,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(true);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<'products' | 'services' | null>(null);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const hoverOpenedAtRef = useRef<number>(0);
  const headerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDesktopMenu(null);
    setMobileOpen(false);
  }, [currentPage]);

  useEffect(() => {
    if (!openDesktopMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDesktopMenu(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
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
    if (openDesktopMenu !== menu) {
      hoverOpenedAtRef.current = Date.now();
      setOpenDesktopMenu(menu);
    }
  };

  const handleDesktopMenuClick = (menu: 'products' | 'services') => {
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
    setMobileOpen(false);
    setOpenDesktopMenu(null);
    onNavigate(page);
  };

  const handlePreset = (preset: Partial<CatalogFilterState>) => {
    setMobileOpen(false);
    setOpenDesktopMenu(null);
    if (onNavigateCatalogPreset) {
      onNavigateCatalogPreset(preset);
    } else {
      onNavigate('catalog');
    }
  };

  const isTransparentHeroHeader = currentPage === 'home' && !scrolled && !openDesktopMenu;

  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar
          visible={announcementVisible}
          onDismiss={() => setAnnouncementVisible(false)}
          onAction={() => handlePreset({ brand: 'ZIMA' })}
        />

        <header
          ref={headerRef}
          className={`transition-colors duration-200 ${
            isTransparentHeroHeader
              ? 'bg-[#030B14]/70 backdrop-blur-md border-b border-[#202D3A]/60'
              : 'ata-glass-header'
          }`}
          onMouseLeave={() => setOpenDesktopMenu(null)}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-3">
            {/* Zone 1: Brand Wordmark */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] rounded-md p-1 transition-opacity hover:opacity-90 shrink-0"
              aria-label="صفحه اصلی آتا باتری"
            >
              <AtaLogoMark />
            </button>

            {/* Zone 2: Primary Desktop Navigation */}
            <nav aria-label="منوی اصلی" className="hidden lg:flex items-center gap-1 xl:gap-1.5">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'home' ? 'text-[#00D2F8]' : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>خانه</span>
                {currentPage === 'home' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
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
                  onClick={() => handleDesktopMenuClick('products')}
                  className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                    currentPage === 'catalog' || currentPage === 'product'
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
                  {(currentPage === 'catalog' || currentPage === 'product') && (
                    <motion.span
                      layoutId="ata-desktop-nav-active"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                      }
                      className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleNav('selector')}
                className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'selector'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>انتخابگر هوشمند</span>
                {currentPage === 'selector' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {/* Services Dropdown Trigger */}
              <div
                className="relative"
                onMouseEnter={() => handleDesktopMenuHover('services')}
              >
                <button
                  type="button"
                  data-testid="nav-services-trigger"
                  aria-expanded={openDesktopMenu === 'services'}
                  onClick={() => handleDesktopMenuClick('services')}
                  className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                    ['warranty', 'orders', 'knowledge', 'downloads'].includes(currentPage)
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
                  {['warranty', 'orders', 'knowledge', 'downloads'].includes(currentPage) && (
                    <motion.span
                      layoutId="ata-desktop-nav-active"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                      }
                      className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <AnimatePresence>
                  {openDesktopMenu === 'services' && (
                    <motion.div
                      data-testid="services-dropdown"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { duration: MOTION_DURATIONS.drawer * 0.85, ease: MOTION_EASE.precision }
                      }
                      className="absolute top-full right-0 mt-1 w-72 rounded-xl bg-[#001325] border border-[#202D3A] shadow-[0_20px_48px_rgba(0,0,0,0.8)] p-2 space-y-1 z-50"
                    >
                      {SERVICE_LINKS.map((svc) => (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => handleNav(svc.id)}
                          className="w-full p-2.5 rounded-lg hover:bg-[#0D1B2A] text-right transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                        >
                          <span className="block text-xs font-bold text-[#F2F6F8]">{svc.label}</span>
                          <span className="block text-[11px] text-[#8294A6] mt-0.5">{svc.desc}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => handleNav('partnership')}
                className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'partnership'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>همکاری تجاری</span>
                {currentPage === 'partnership' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNav('about')}
                className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'about'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>درباره ما</span>
                {currentPage === 'about' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNav('contact')}
                className={`relative px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  currentPage === 'contact'
                    ? 'text-[#00D2F8]'
                    : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                <span>تماس با ما</span>
                {currentPage === 'contact' && (
                  <motion.span
                    layoutId="ata-desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                    }
                    className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-[#00D2F8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </nav>

            {/* Zone 3: Search, Account, Cart & Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              {onOpenSearch && (
                <button
                  type="button"
                  data-testid="open-search-modal"
                  onClick={onOpenSearch}
                  aria-label="جستجو در کاتالوگ و سایت"
                  className="min-h-[40px] min-w-[40px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#C4C6CD] hover:text-[#00D2F8] flex items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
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
                  className="hidden sm:flex min-h-[40px] min-w-[40px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#C4C6CD] hover:text-[#00D2F8] items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleNav('cart')}
                aria-label={`سبد خرید (${cartUnits} عدد)`}
                className="relative min-h-[40px] min-w-[40px] px-2.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#F2F6F8] flex items-center justify-center gap-2 ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <ShoppingBag className="h-4 w-4 text-[#00D2F8]" aria-hidden="true" />
                <motion.span
                  key={cartUnits}
                  initial={prefersReducedMotion ? false : { scale: 1.25 }}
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
                className="hidden xl:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
              >
                انتخاب باتری خودرو
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-label="باز کردن منوی ناوبری"
                className="lg:hidden min-h-[40px] min-w-[40px] rounded-md bg-[#0D1B2A] border border-[#202D3A] text-[#F2F6F8] flex items-center justify-center hover:border-[#00D2F8] transition-colors"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Desktop Products Mega Menu */}
          <AnimatePresence>
            {openDesktopMenu === 'products' && (
              <motion.div
                data-testid="products-mega-menu"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }
                }
                className="hidden lg:block border-t border-[#202D3A] bg-[#001325]/98 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
              >
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-6 items-stretch">
                  {/* ZIMA Card */}
                  <div className="col-span-4 p-4 rounded-xl bg-[#07111D] border border-[#00D2F8]/35 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#00D2F8]">
                          برند تولیدی اول
                        </span>
                        <ZimaWordmark size="sm" />
                      </div>
                      <p className="text-xs text-[#C4C6CD] leading-relaxed">
                        ۹ مدل رسمی سواری (۵۰ تا ۷۴ آمپر سیلد) و سنگین تجاری (۱۵۰ و ۲۰۰ آمپر سیلد و
                        غیرسیلد).
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handlePreset({ brand: 'ZIMA', category: 'automotive' })}
                        className="px-3 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] ata-btn-press"
                      >
                        سری سواری زیما
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePreset({ brand: 'ZIMA', category: 'heavy-duty' })}
                        className="px-3 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] ata-btn-press"
                      >
                        سری سنگین زیما
                      </button>
                    </div>
                  </div>

                  {/* ASA Card */}
                  <div className="col-span-4 p-4 rounded-xl bg-[#07111D] border border-[#D4AF37]/35 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#D4AF37]">
                          برند تولیدی دوم
                        </span>
                        <AsaWordmark size="sm" />
                      </div>
                      <p className="text-xs text-[#C4C6CD] leading-relaxed">
                        برند مستقل تولیدی شرکت قلب صنعت جهان. مشخصات مدل‌ها، قیمت و موجودی از طریق
                        استعلام کارشناسی اعلام می‌شود.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDesktopMenu(null);
                          if (onInquireAsa) onInquireAsa();
                          else handleNav('contact');
                        }}
                        className="px-3 py-1.5 rounded bg-[#D4AF37] text-[#001325] text-xs font-bold ata-btn-press"
                      >
                        استعلام مدل‌های ASA
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePreset({ brand: 'ASA' })}
                        className="px-3 py-1.5 rounded bg-[#0D1B2A] border border-[#202D3A] hover:border-[#D4AF37] text-xs font-semibold text-[#F2F6F8] ata-btn-press"
                      >
                        صفحه وضعیت ASA
                      </button>
                    </div>
                  </div>

                  {/* Capacity Quick Selector */}
                  <div className="col-span-4 p-4 rounded-xl bg-[#07111D] border border-[#202D3A] flex flex-col justify-between gap-3">
                    <div className="space-y-2.5">
                      <span className="block text-xs font-bold text-[#F2F6F8]">
                        فیلتر سریع ظرفیت (آمپرساعت)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CATALOG_CAPACITIES.map((cap) => (
                          <button
                            key={cap}
                            type="button"
                            dir="ltr"
                            onClick={() => handlePreset({ brand: 'ZIMA', capacityAh: cap })}
                            className="px-2.5 py-1 rounded border border-[#202D3A] bg-[#0D1B2A] hover:border-[#00D2F8] font-spec text-xs font-bold text-[#F2F6F8] ata-btn-press"
                          >
                            {cap} Ah
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePreset({ brand: 'all', category: 'all', capacityAh: 'all' })}
                      className="w-full min-h-[38px] px-4 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold inline-flex items-center justify-center gap-2 ata-btn-press"
                    >
                      <span>مشاهده کاتالوگ کامل ZIMA و ASA</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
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
        title="منوی آتا باتری"
        subtitle="شرکت قلب صنعت جهان · ZIMA & ASA"
        testId="mobile-navigation-drawer"
      >
        <nav aria-label="منوی موبایل" className="space-y-2 text-sm">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-right font-medium flex items-center justify-between ${
              currentPage === 'home'
                ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
            }`}
          >
            <span>خانه</span>
          </button>

          {/* Expandable Products Section */}
          <div className="rounded-lg border border-[#202D3A] bg-[#001325]/60 overflow-hidden">
            <button
              type="button"
              aria-expanded={mobileProductsExpanded}
              onClick={() => setMobileProductsExpanded((v) => !v)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-right font-semibold text-[#F2F6F8] flex items-center justify-between"
            >
              <span>محصولات ZIMA و ASA</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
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
                  <div className="px-3 pb-3 space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => handlePreset({ brand: 'all', category: 'all', capacityAh: 'all' })}
                      className="w-full min-h-[38px] px-3 py-2 rounded bg-[#0D1B2A] text-[#00D2F8] font-bold text-right"
                    >
                      همه محصولات کاتالوگ
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset({ brand: 'ZIMA', category: 'automotive' })}
                      className="w-full min-h-[38px] px-3 py-2 rounded bg-[#07111D] text-[#C4C6CD] text-right"
                    >
                      سری سواری زیما (۵۰ تا ۷۴ آمپر)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset({ brand: 'ZIMA', category: 'heavy-duty' })}
                      className="w-full min-h-[38px] px-3 py-2 rounded bg-[#07111D] text-[#C4C6CD] text-right"
                    >
                      سری سنگین زیما (۱۵۰ و ۲۰۰ آمپر)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset({ brand: 'ASA' })}
                      className="w-full min-h-[38px] px-3 py-2 rounded bg-[#07111D] text-[#D4AF37] text-right"
                    >
                      برند آسا (ASA — نیازمند استعلام)
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => handleNav('selector')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-right font-medium flex items-center justify-between ${
              currentPage === 'selector'
                ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
            }`}
          >
            <span>انتخابگر هوشمند باتری</span>
          </button>

          {/* Expandable Services Section */}
          <div className="rounded-lg border border-[#202D3A] bg-[#001325]/60 overflow-hidden">
            <button
              type="button"
              aria-expanded={mobileServicesExpanded}
              onClick={() => setMobileServicesExpanded((v) => !v)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-right font-semibold text-[#F2F6F8] flex items-center justify-between"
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
                    {SERVICE_LINKS.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => handleNav(svc.id)}
                        className="w-full min-h-[38px] px-3 py-2 rounded bg-[#07111D] text-[#C4C6CD] hover:text-[#00D2F8] text-right block"
                      >
                        {svc.label}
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
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-right font-medium ${
              currentPage === 'partnership'
                ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
            }`}
          >
            همکاری تجاری و عاملیت
          </button>

          <button
            type="button"
            onClick={() => handleNav('about')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-right font-medium ${
              currentPage === 'about'
                ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
            }`}
          >
            درباره قلب صنعت جهان و آتا باتری
          </button>

          <button
            type="button"
            onClick={() => handleNav('contact')}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md text-right font-medium ${
              currentPage === 'contact'
                ? 'bg-[#001325] text-[#00D2F8] border border-[#00D2F8]/40'
                : 'text-[#C4C6CD] hover:bg-[#0D1B2A]'
            }`}
          >
            تماس با ما
          </button>

          <div className="pt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleNav('selector')}
              className="min-h-[44px] px-3 py-2 rounded-md bg-[#00D2F8] text-[#001325] text-xs font-bold"
            >
              انتخاب باتری خودرو
            </button>
            {onOpenAccount && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAccount();
                }}
                className="min-h-[44px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] text-[#F2F6F8] text-xs font-semibold"
              >
                حساب و پیش‌نویس‌ها
              </button>
            )}
          </div>
        </nav>
      </Drawer>

      {/* Compact Mobile Bottom Navigation Bar (56px height, <7% of mobile viewport) */}
      <nav
        aria-label="ناوبری سریع موبایل"
        data-testid="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#07111D]/95 backdrop-blur-lg border-t border-[#202D3A] grid grid-cols-5"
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
            currentPage === 'catalog' || currentPage === 'product'
              ? 'text-[#00D2F8]'
              : 'text-[#8294A6]'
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

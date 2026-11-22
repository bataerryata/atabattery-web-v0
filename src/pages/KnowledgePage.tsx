import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import {
  BRAND_REGISTRY,
  KNOWLEDGE_ARTICLES,
  USED_BATTERY_PURCHASE_POLICY,
  getBrandNamesSummaryFa,
} from '../data/catalog';
import { Accordion, Breadcrumb, StatusBadge, Tabs } from '../components/ui';
import type { AppRoute } from '../components/Navbar';

interface KnowledgePageProps {
  onNavigate: (page: AppRoute) => void;
}

const GENERAL_BATTERY_FAQS = [
  {
    title: 'چگونه بفهمم باتری سواری ۵۰ تا ۷۴ آمپر یا سنگین ۱۵۰ تا ۲۰۰ آمپر برای خودروی من مناسب است؟',
    content:
      'انتخاب دقیق به ابعاد محل نصب (L2 با طول ۲۴۰ میلی‌متر، L3 با طول ۲۷۸ میلی‌متر یا سری B سنگین با طول ۵۱۳ میلی‌متر)، نوع پایه (B13/B00)، چیدمان قطب و ظرفیت پیشنهادی سازنده خودرو بستگی دارد. می‌توانید از انتخابگر هوشمند استفاده کرده یا با کارشناس فنی استعلام بگیرید.',
  },
  {
    title: 'تفاوت اصلی فناوری صفحات اکسپند شده (Expanded Metal Grids) با صفحات سنتی چیست؟',
    content:
      'صفحات اکسپند شده از ورق آلیاژی سرب-کلسیم با پانچ و کشش مکانیکی ساخته می‌شوند؛ این ساختار یکپارچه مقاومت بالاتری در برابر خوردگی و لرزش ایجاد کرده و افت ولتاژ هنگام استارت سرد را کاهش می‌دهد.',
  },
  {
    title: `مدت گارانتی محصولات ${getBrandNamesSummaryFa(BRAND_REGISTRY)} چقدر است؟`,
    content:
      'در کاتالوگ رسمی خودروهای سواری زیما، «۱۴ ماه ضمانت واقعی تعویض» درج شده است. شرایط تکمیلی سری سواری، مدت ضمانت سری سنگین (۱۵۰ و ۲۰۰ آمپر) و ضوابط برندهای استعلامی نیازمند استعلام از واحد فروش و پشتیبانی است.',
  },
  {
    title: 'شرایط خرید یا تعویض باتری فرسوده با برندهای مختلف چگونه است؟',
    content: `${USED_BATTERY_PURCHASE_POLICY.policyStatementFa} در این وب‌سایت پیش از تعیین تعرفه رسمی مصوب یا بررسی کارشناسی، مبلغ ریالی نمایش داده نمی‌شود.`,
  },
];

export const KnowledgePage: React.FC<KnowledgePageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedArticleId, setExpandedArticleId] = useState<string>(KNOWLEDGE_ARTICLES[0].id);

  const categories = useMemo(
    () => [
      { id: 'all', label: 'همه موضوعات' },
      ...Array.from(new Set(KNOWLEDGE_ARTICLES.map((a) => a.categoryFa))).map((cat) => ({
        id: cat,
        label: cat,
      })),
    ],
    [],
  );

  const visibleArticles = useMemo(
    () =>
      selectedCategory === 'all'
        ? KNOWLEDGE_ARTICLES
        : KNOWLEDGE_ARTICLES.filter((a) => a.categoryFa === selectedCategory),
    [selectedCategory],
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-[#202D3A] pb-6 space-y-2">
        <Breadcrumb
          items={[
            { label: 'خانه', onClick: () => onNavigate('home') },
            { label: 'مرکز دانش فنی آتا باتری' },
          ]}
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F2F6F8]">
          مرکز دانش فنی، راهنمای انتخاب و نگهداری باتری خودرو
        </h1>
        <p className="text-xs sm:text-sm text-[#C4C6CD] max-w-3xl">
          مجموعه راهنماهای مهندسی و کاربردی مبتنی بر مشخصات فنی کاتالوگ رسمی شرکت قلب صنعت جهان
          (آتا باتری) و فناوری صفحات اکسپند شده سرب-کلسیم.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs
          options={categories}
          value={selectedCategory}
          onChange={setSelectedCategory}
          ariaLabel="فیلتر موضوعات دانش فنی"
        />

        <button
          type="button"
          onClick={() => onNavigate('downloads')}
          className="min-h-[38px] px-4 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-2 transition-colors"
        >
          <span>مرکز دانلود کاتالوگ رسمی</span>
          <ArrowLeft className="h-3.5 w-3.5 text-[#00D2F8]" aria-hidden="true" />
        </button>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleArticles.map((article) => {
          const isExpanded = expandedArticleId === article.id;
          return (
            <article
              key={article.id}
              data-testid={`knowledge-article-${article.id}`}
              className="ata-card rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge tone="cyan">{article.categoryFa}</StatusBadge>
                  <span className="text-[11px] text-[#8294A6] inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{article.readTimeFa}</span>
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#F2F6F8] flex items-start gap-2 leading-snug">
                  <BookOpen className="h-4 w-4 text-[#00D2F8] shrink-0 mt-1" aria-hidden="true" />
                  <span>{article.titleFa}</span>
                </h2>

                <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                  {article.summaryFa}
                </p>

                {isExpanded && (
                  <ul className="space-y-2.5 pt-3 border-t border-[#202D3A] text-xs sm:text-sm text-[#F2F6F8]">
                    {article.pointsFa.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 leading-relaxed">
                        <CheckCircle2
                          className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedArticleId(isExpanded ? '' : article.id)
                  }
                  className="text-xs font-bold text-[#00D2F8] hover:underline"
                >
                  {isExpanded ? 'بستن جزئیات مقاله' : 'مطالعه نکات کامل فنی'}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(article.relatedActionRoute)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{article.relatedActionLabel}</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* General Technical FAQ */}
      <div className="ata-card rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#F2F6F8]">پرسش‌های متداول فنی و انتخاب باتری</h2>
        <Accordion items={GENERAL_BATTERY_FAQS} defaultOpenIndex={0} />
      </div>
    </div>
  );
};

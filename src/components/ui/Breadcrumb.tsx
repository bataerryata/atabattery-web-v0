import React from 'react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  ltr?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => (
  <nav aria-label="مسیر راهنما" className={`text-xs text-[#8294A6] flex flex-wrap items-center gap-2 ${className}`}>
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {item.onClick && !isLast ? (
            <button
              type="button"
              onClick={item.onClick}
              dir={item.ltr ? 'ltr' : undefined}
              className={`hover:text-[#00D2F8] transition-colors ${item.ltr ? 'font-spec' : ''}`}
            >
              {item.label}
            </button>
          ) : (
            <span
              aria-current={isLast ? 'page' : undefined}
              dir={item.ltr ? 'ltr' : undefined}
              className={`${isLast ? 'text-[#00D2F8] font-medium' : ''} ${item.ltr ? 'font-spec' : ''}`}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);

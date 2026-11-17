import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="صفحه‌بندی نتایج"
      className={`flex items-center justify-center gap-1.5 pt-4 ${className}`}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="صفحه قبلی"
        className="min-h-[38px] min-w-[38px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] disabled:opacity-40 text-[#F2F6F8] flex items-center justify-center transition-colors"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {pages.map((p) => {
        const active = p === currentPage;
        return (
          <button
            key={p}
            type="button"
            aria-label={`صفحه ${p}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={`min-h-[38px] min-w-[38px] px-3 rounded-md font-spec text-xs font-bold border transition-colors tabular-nums ${
              active
                ? 'bg-[#00D2F8] border-[#00D2F8] text-[#001325]'
                : 'bg-[#0D1B2A] border-[#202D3A] text-[#C4C6CD] hover:border-[#00D2F8] hover:text-[#F2F6F8]'
            }`}
          >
            {p}
          </button>
        );
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="صفحه بعدی"
        className="min-h-[38px] min-w-[38px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] disabled:opacity-40 text-[#F2F6F8] flex items-center justify-center transition-colors"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
};

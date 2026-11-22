import React from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { BRAND_REGISTRY, OFFICIAL_CONTACT, getBrandNamesSummaryFa } from '../../data/catalog';

interface AnnouncementBarProps {
  visible: boolean;
  onDismiss: () => void;
  onAction: () => void;
}

/**
 * Slim (<= 36px) top announcement bar honoring corporate brand hierarchy
 * and zero promotional-spam discipline.
 */
export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  visible,
  onDismiss,
  onAction,
}) => {
  if (!visible) return null;
  const brandSummary = getBrandNamesSummaryFa(BRAND_REGISTRY);

  return (
    <div
      data-testid="announcement-bar"
      className="bg-[#020810]/92 backdrop-blur-md border-b border-[rgba(0,210,248,0.12)] text-[11px] text-[#C4C6CD] h-8 sm:h-9 px-3 sm:px-6 flex items-center justify-between gap-2"
    >
      <div className="max-w-7xl mx-auto flex-1 flex items-center justify-center gap-2 min-w-0 truncate">
        <span className="truncate">
          <strong className="text-[#D4AF37] font-semibold">{OFFICIAL_CONTACT.parentCompanyFa}</strong>
          {' · '}
          <span className="text-[#F2F6F8]">{OFFICIAL_CONTACT.businessBrandFa}</span>
          {' — '}
          <span>عرضه و استعلام برندهای مستقل {brandSummary}</span>
        </span>
        <button
          type="button"
          onClick={onAction}
          className="hidden sm:inline-flex items-center gap-1 text-[#00D2F8] hover:underline font-semibold shrink-0"
        >
          <span>کاتالوگ رسمی</span>
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="بستن نوار اطلاعیه"
        className="text-[#8294A6] hover:text-[#F2F6F8] p-1 rounded shrink-0"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

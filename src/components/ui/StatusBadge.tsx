import React from 'react';

export type StatusTone = 'cyan' | 'gold' | 'neutral' | 'danger';

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusTone;
  dir?: 'rtl' | 'ltr';
  className?: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  cyan: 'bg-[#00D2F8]/10 border-[#00D2F8]/35 text-[#00D2F8]',
  gold: 'bg-[#D4AF37]/10 border-[#D4AF37]/35 text-[#D4AF37]',
  neutral: 'bg-[#07111D] border-[#202D3A] text-[#C4C6CD]',
  danger: 'bg-[#ffb4ab]/10 border-[#ffb4ab]/35 text-[#ffb4ab]',
};

/**
 * Crisp rectangular technical status badge (non-pill, restrained single-tag usage).
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  children,
  tone = 'neutral',
  dir,
  className = '',
}) => (
  <span
    dir={dir}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-semibold leading-none whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
  >
    {children}
  </span>
);

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  sub?: string;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: TabsProps<T>) {
  const tabGroupId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#07111D] border border-[#202D3A] ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
              active ? 'text-[#001325]' : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`ata-tab-pill-${tabGroupId}`}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: MOTION_DURATIONS.cardHover, ease: MOTION_EASE.precision }
                }
                className="absolute inset-0 rounded-md bg-[#00D2F8]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {opt.sub && (
              <span
                className={`relative z-10 mr-1.5 text-[10px] ${
                  active ? 'text-[#001325]/80' : 'text-[#8294A6]'
                }`}
              >
                ({opt.sub})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

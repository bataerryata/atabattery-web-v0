import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

export interface AccordionItem {
  id?: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  defaultOpenIndex?: number | null;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  defaultOpenIndex = 0,
  className = '',
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className={`divide-y divide-[#202D3A] ${className}`}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.id ?? item.title} className="py-3">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full flex items-center justify-between gap-4 text-right text-sm font-semibold text-[#F2F6F8] hover:text-[#00D2F8] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] rounded transition-colors"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#00D2F8]' : 'text-[#8294A6]'
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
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
                  <div className="pt-2 text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

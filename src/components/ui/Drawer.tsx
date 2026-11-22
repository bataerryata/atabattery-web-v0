import React, { useId, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { useAccessibleOverlay } from '../../utils/overlayA11y';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerSlot?: React.ReactNode;
  side?: 'right' | 'left';
  children: React.ReactNode;
  testId?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerSlot,
  side = 'right',
  children,
  testId,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  useAccessibleOverlay({
    open,
    onClose,
    containerRef: drawerRef,
  });

  const hiddenX = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={headerSlot ? undefined : titleId}
          aria-label={headerSlot ? title : undefined}
          data-testid={testId}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : MOTION_DURATIONS.micro }}
          className="fixed inset-0 z-50 flex bg-[#030B14]/75 backdrop-blur-sm overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            initial={prefersReducedMotion ? false : { x: hiddenX }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: hiddenX }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: MOTION_DURATIONS.drawer, ease: MOTION_EASE.precision }
            }
            className={`relative w-full max-w-md h-full bg-[#07111D] border-[#202D3A] flex flex-col shadow-[0_24px_64px_rgba(0,0,0,0.85)] focus:outline-none ${
              side === 'right' ? 'mr-auto border-r' : 'ml-auto border-l'
            }`}
          >
            <div className="px-5 py-3.5 border-b border-[rgba(0,210,248,0.12)] bg-[#030B14] flex items-center justify-between gap-3 shrink-0">
              {headerSlot ? (
                headerSlot
              ) : (
                <div>
                  <h2 id={titleId} className="text-sm sm:text-base font-bold text-[#F2F6F8]">
                    {title}
                  </h2>
                  {subtitle && <p className="text-[11px] text-[#8294A6] mt-0.5">{subtitle}</p>}
                </div>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پنل"
                className="min-h-[38px] min-w-[38px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#C4C6CD] hover:text-[#F2F6F8] flex items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

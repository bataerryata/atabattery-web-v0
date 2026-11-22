import React, { useId, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { useAccessibleOverlay } from '../../utils/overlayA11y';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  testId?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-2xl',
  testId,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  useAccessibleOverlay({
    open,
    onClose,
    containerRef: dialogRef,
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-testid={testId}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : MOTION_DURATIONS.micro }}
          className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 pt-12 sm:pt-16 bg-[#030B14]/80 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: MOTION_DURATIONS.modal, ease: MOTION_EASE.precision }
            }
            className={`w-full ${maxWidthClass} bg-[#001325] border border-[#202D3A] rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden focus:outline-none`}
          >
            <div className="px-5 py-4 border-b border-[#202D3A] flex items-center justify-between gap-4 bg-[#07111D]/80">
              <div>
                <h2 id={titleId} className="text-base font-bold text-[#F2F6F8]">
                  {title}
                </h2>
                {subtitle && <p className="text-xs text-[#8294A6] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پنجره"
                className="min-h-[38px] min-w-[38px] rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-[#C4C6CD] hover:text-[#F2F6F8] flex items-center justify-center ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 sm:p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

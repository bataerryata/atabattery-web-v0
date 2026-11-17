import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

interface ToastProps {
  message: string;
  onDismiss?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }
          }
          className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 sm:max-w-sm bg-[#001325] border border-[#00D2F8]/60 text-[#F2F6F8] px-4 py-3 rounded-lg shadow-[0_12px_32px_rgba(0,0,0,0.75)] flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#00D2F8] shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="بستن اعلان"
              className="text-[#8294A6] hover:text-[#F2F6F8] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] rounded"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

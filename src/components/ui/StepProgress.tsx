import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';
import { CapacityProgress } from '../motion/EnergyGraphics';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

interface StepProgressProps {
  steps: StepItem[];
  currentIndex: number; // 0-based
  onStepClick?: (index: number) => void;
  className?: string;
}

export const StepProgress: React.FC<StepProgressProps> = ({
  steps,
  currentIndex,
  onStepClick,
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const safeIndex = Math.max(0, Math.min(currentIndex, steps.length - 1));
  const progressPct = steps.length > 1 ? Math.round(((safeIndex + 1) / steps.length) * 100) : 100;

  return (
    <div className={`ata-card rounded-xl p-4 sm:p-5 space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[#00D2F8]">
          مرحله <span className="font-spec">{safeIndex + 1}</span> از{' '}
          <span className="font-spec">{steps.length}</span>
        </span>
        <span className="font-spec text-[#8294A6] tabular-nums" dir="ltr">
          {progressPct}%
        </span>
      </div>

      {/* Animated Cyan-Gold Energy Track using GPU scaleX */}
      <CapacityProgress percent={progressPct} className="h-1.5" />

      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {steps.map((step, idx) => {
          const isCompleted = idx < safeIndex;
          const isActive = idx === safeIndex;
          const clickable = Boolean(onStepClick);
          return (
            <li key={step.id}>
              <motion.button
                type="button"
                disabled={!clickable}
                onClick={() => onStepClick?.(idx)}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: isActive ? 1 : 0.99 }
                }
                transition={{ duration: MOTION_DURATIONS.micro, ease: MOTION_EASE.precision }}
                className={`w-full text-right p-2.5 rounded-lg border transition-colors flex items-start gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8] ${
                  isActive
                    ? 'bg-[#00D2F8]/12 border-[#00D2F8] text-[#F2F6F8] shadow-[0_0_20px_rgba(0,210,248,0.12)]'
                    : isCompleted
                      ? 'bg-[#07111D] border-[#D4AF37]/45 text-[#F2F6F8]'
                      : 'bg-[#07111D]/60 border-[#202D3A] text-[#8294A6]'
                } ${clickable ? 'hover:border-[#00D2F8]' : 'cursor-default'}`}
              >
                <span
                  className={`font-spec h-5 w-5 rounded flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 transition-colors ${
                    isActive
                      ? 'bg-[#00D2F8] text-[#001325]'
                      : isCompleted
                        ? 'bg-[#D4AF37] text-[#001325]'
                        : 'bg-[#0D1B2A] text-[#8294A6]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold truncate">{step.label}</span>
                  {step.description && (
                    <span className="block text-[10px] text-[#8294A6] truncate">
                      {step.description}
                    </span>
                  )}
                </span>
              </motion.button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE } from '../../utils/motionTokens';

interface LoadingSkeletonProps {
  cards?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  cards = 3,
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-busy="true"
      aria-label="در حال آماده‌سازی اطلاعات"
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}
    >
      {Array.from({ length: cards }).map((_, i) => (
        <div
          key={i}
          className="relative overflow-hidden ata-card rounded-lg p-5 space-y-4"
        >
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#00D2F8]/8 to-transparent"
              initial={{ x: '-120%' }}
              animate={{ x: '240%' }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: MOTION_EASE.standard,
                delay: i * 0.12,
              }}
            />
          )}
          <div className="aspect-[4/3] rounded-lg bg-[#0D1B2A]" />
          <div className="space-y-2">
            <div className="h-3 w-1/3 bg-[#0D1B2A] rounded" />
            <div className="h-4 w-3/4 bg-[#202D3A] rounded" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#202D3A]">
            <div className="h-8 bg-[#0D1B2A] rounded" />
            <div className="h-8 bg-[#0D1B2A] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_DURATIONS, MOTION_EASE } from '../../utils/motionTokens';

/**
 * Subtle ambient cyan pulse accent for architectural telemetry/energy focal points.
 */
export const EnergyPulse: React.FC<{
  tone?: 'cyan' | 'gold';
  size?: 'sm' | 'md';
  className?: string;
}> = ({ tone = 'cyan', size = 'sm', className = '' }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const color = tone === 'gold' ? '#D4AF37' : '#00D2F8';
  const boxSize = size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2';

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 ${boxSize} ${className}`}
    >
      {!prefersReducedMotion && (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: color }}
          animate={{ scale: [1, 2.1, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span
        className={`relative rounded-full ${boxSize}`}
        style={{ backgroundColor: color }}
      />
    </span>
  );
};

/**
 * Decorative blueprint circuit line with controlled cyan-gold signal trace.
 */
export const CircuitTrace: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <svg
      viewBox="0 0 400 300"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M28 248 H160 L205 202 H372"
        fill="none"
        stroke="rgba(0, 210, 248, 0.26)"
        strokeWidth="2"
      />
      <path
        d="M28 248 H160 L205 202 H372"
        fill="none"
        stroke="#00D2F8"
        strokeWidth="2"
        strokeDasharray="10 10"
        className={prefersReducedMotion ? '' : 'ata-energy-flow'}
      />
      <circle cx="28" cy="248" r="4" fill="#00D2F8" />
      <circle cx="205" cy="202" r="3" fill="#00D2F8" opacity="0.85" />
      <circle cx="372" cy="202" r="4" fill="#D4AF37" />
    </svg>
  );
};

/**
 * Controlled horizontal cyan beam sweep across dark hero/showcase media stages.
 */
export const LightSweep: React.FC<{
  className?: string;
  intervalSeconds?: number;
}> = ({ className = '', intervalSeconds = 7.5 }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#00D2F8]/14 to-transparent skew-x-[-18deg] ${className}`}
      initial={{ x: '-140%', opacity: 0 }}
      animate={{ x: ['140%', '-140%'], opacity: [0, 0.85, 0] }}
      transition={{
        duration: 2.4,
        repeat: Infinity,
        repeatDelay: Math.max(3, intervalSeconds - 2.4),
        ease: MOTION_EASE.standard,
      }}
    />
  );
};

/**
 * Minimal architectural energy ring badge used behind studio focal graphics.
 */
export const PowerCore: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 120, className = '' }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`pointer-events-none relative flex items-center justify-center ${className}`}
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: MOTION_DURATIONS.ambientLoop * 1.3, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="rgba(0, 210, 248, 0.2)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <circle
          cx="50"
          cy="50"
          r="36"
          fill="none"
          stroke="rgba(212, 175, 55, 0.25)"
          strokeWidth="1"
          strokeDasharray="16 14"
        />
      </motion.svg>
      <div
        className="absolute h-5 w-5 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(0, 210, 248, 0.55) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};

/**
 * Animated RTL-safe capacity / step energy bar (uses scaleX transform for 60fps compositor performance).
 */
export const CapacityProgress: React.FC<{
  percent: number;
  disabled?: boolean;
  tone?: 'cyan-gold' | 'cyan';
  className?: string;
}> = ({ percent, disabled = false, tone = 'cyan-gold', className = '' }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const clamped = Math.max(0, Math.min(100, disabled ? 12 : percent));

  return (
    <div
      className={`relative h-2 w-full rounded-full bg-[#07111D] border border-[#202D3A] overflow-hidden ${className}`}
    >
      <motion.div
        className={`h-full w-full origin-right rounded-full ${
          tone === 'cyan-gold'
            ? 'bg-gradient-to-l from-[#00D2F8] to-[#D4AF37]'
            : 'bg-[#00D2F8]'
        }`}
        initial={false}
        animate={{ scaleX: clamped / 100 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: MOTION_DURATIONS.cardHover * 1.3, ease: MOTION_EASE.precision }
        }
      />
    </div>
  );
};

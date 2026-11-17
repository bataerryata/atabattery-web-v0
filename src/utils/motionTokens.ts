/**
 * ATA Battery — Centralized Motion Design Tokens
 * All timings, easings, and stagger rules follow a controlled automotive
 * technology motion language using compositor-only transform/opacity properties.
 */

export const MOTION_DURATIONS = {
  /** Micro-interactions: focus rings, badge pops, button presses (150–200ms) */
  micro: 0.18,
  /** Card elevations, hover transitions, tab switches (200–350ms) */
  cardHover: 0.24,
  /** Drawers, dropdowns, and mega menus (250–350ms) */
  drawer: 0.28,
  /** Modals and dialog panels (250–300ms) */
  modal: 0.26,
  /** Subtle route content transition */
  route: 0.22,
  /** Section and hero choreographed reveals (500–800ms) */
  reveal: 0.56,
  heroReveal: 0.68,
  /** Ambient background motion loops (6–12s) */
  ambientLoop: 8.5,
} as const;

export const MOTION_EASE = {
  /** Precision automotive deceleration curve (fast start, crisp settle) */
  precision: [0.16, 1, 0.3, 1] as const,
  /** Smooth standard transition for drawers, menus, and modals */
  standard: [0.22, 1, 0.36, 1] as const,
  /** Snappy exit curve so closing overlays feel responsive */
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOTION_STAGGER = {
  fast: 0.045,
  normal: 0.075,
  hero: 0.09,
} as const;

export type RevealVariant = 'fadeUp' | 'fadeIn' | 'slideRight' | 'slideLeft' | 'scale';

export interface MotionOffset {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

export function getRevealInitialOffset(
  variant: RevealVariant,
  prefersReducedMotion: boolean,
): MotionOffset {
  if (prefersReducedMotion) {
    return { x: 0, y: 0, scale: 1, opacity: 1 };
  }
  switch (variant) {
    case 'fadeUp':
      return { x: 0, y: 18, scale: 1, opacity: 0 };
    case 'fadeIn':
      return { x: 0, y: 0, scale: 1, opacity: 0 };
    case 'slideRight':
      return { x: 24, y: 0, scale: 1, opacity: 0 };
    case 'slideLeft':
      return { x: -24, y: 0, scale: 1, opacity: 0 };
    case 'scale':
      return { x: 0, y: 8, scale: 0.97, opacity: 0 };
  }
}

export function getAccessibleTransition(
  duration: number,
  prefersReducedMotion: boolean,
  delay = 0,
  ease: readonly [number, number, number, number] = MOTION_EASE.precision,
) {
  if (prefersReducedMotion) {
    return { duration: 0.01, delay: 0 };
  }
  return { duration, delay, ease };
}

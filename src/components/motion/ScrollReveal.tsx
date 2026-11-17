import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  MOTION_DURATIONS,
  MOTION_STAGGER,
  getAccessibleTransition,
  getRevealInitialOffset,
  type RevealVariant,
} from '../../utils/motionTokens';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  as?: 'div' | 'section' | 'article';
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fadeUp',
  delay = 0,
  duration = MOTION_DURATIONS.reveal,
  className = '',
  as = 'div',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const initialOffset = getRevealInitialOffset(variant, prefersReducedMotion);
  const transition = getAccessibleTransition(duration, prefersReducedMotion, delay);
  const Component =
    as === 'section' ? motion.section : as === 'article' ? motion.article : motion.div;

  return (
    <Component
      initial={prefersReducedMotion ? false : initialOffset}
      whileInView={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={transition}
      className={className}
    >
      {children}
    </Component>
  );
};

interface RevealGroupProps {
  children: React.ReactNode;
  stagger?: number;
  className?: string;
  testId?: string;
}

export const RevealGroup: React.FC<RevealGroupProps> = ({
  children,
  stagger = MOTION_STAGGER.normal,
  className = '',
  testId,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      data-testid={testId}
      initial={prefersReducedMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReducedMotion ? 0 : stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface RevealItemProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  className?: string;
}

export const RevealItem: React.FC<RevealItemProps> = ({
  children,
  variant = 'fadeUp',
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const initialOffset = getRevealInitialOffset(variant, prefersReducedMotion);

  return (
    <motion.div
      variants={{
        hidden: initialOffset,
        visible: {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          transition: getAccessibleTransition(MOTION_DURATIONS.reveal, prefersReducedMotion),
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_STAGGER,
  getAccessibleTransition,
  getRevealInitialOffset,
} from './motionTokens';

test('motion duration tokens respect ATA performance and cinematic budgets', () => {
  assert.ok(MOTION_DURATIONS.micro >= 0.15 && MOTION_DURATIONS.micro <= 0.2);
  assert.ok(MOTION_DURATIONS.cardHover >= 0.2 && MOTION_DURATIONS.cardHover <= 0.35);
  assert.ok(MOTION_DURATIONS.drawer >= 0.25 && MOTION_DURATIONS.drawer <= 0.35);
  assert.ok(MOTION_DURATIONS.modal >= 0.25 && MOTION_DURATIONS.modal <= 0.3);
  assert.ok(MOTION_DURATIONS.reveal >= 0.5 && MOTION_DURATIONS.reveal <= 0.8);
  assert.ok(MOTION_DURATIONS.ambientLoop >= 6 && MOTION_DURATIONS.ambientLoop <= 12);
  assert.ok(MOTION_STAGGER.fast < MOTION_STAGGER.normal);
  assert.equal(MOTION_EASE.precision.length, 4);
});

test('getRevealInitialOffset returns static visible fallback when reduced motion is enabled', () => {
  const variants = ['fadeUp', 'fadeIn', 'slideRight', 'slideLeft', 'scale'] as const;
  for (const variant of variants) {
    const reduced = getRevealInitialOffset(variant, true);
    assert.deepEqual(reduced, { x: 0, y: 0, scale: 1, opacity: 1 });
  }
  assert.equal(getRevealInitialOffset('fadeUp', false).y, 18);
  assert.equal(getRevealInitialOffset('slideRight', false).x, 24);
  assert.equal(getRevealInitialOffset('slideLeft', false).x, -24);
  assert.equal(getRevealInitialOffset('scale', false).scale, 0.97);
});

test('getAccessibleTransition collapses duration and delay under reduced motion', () => {
  const normal = getAccessibleTransition(MOTION_DURATIONS.reveal, false, 0.12);
  assert.equal(normal.duration, MOTION_DURATIONS.reveal);
  assert.equal(normal.delay, 0.12);

  const reduced = getAccessibleTransition(MOTION_DURATIONS.reveal, true, 0.25);
  assert.equal(reduced.duration, 0.01);
  assert.equal(reduced.delay, 0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_MAX_DURATION_MS,
  getIntroActFromElapsed,
  selectIntroMedia,
  type IntroMediaConfig,
} from './introConfig.ts';

const SAMPLE_CONFIG: IntroMediaConfig = {
  desktopVideoSrc: '/assets/video/ata-intro-desktop.mp4',
  mobileVideoSrc: '/assets/video/ata-intro-mobile.mp4',
  posterSrc: '/src/assets/images/hero_electric_supercar_1794909455551.jpg',
  maxDurationMs: 7500, // Should always clamp to <= 5000ms
};

test('selectIntroMedia enforces <= 5000ms cap and selects viewport-appropriate clean video', () => {
  const desktop = selectIntroMedia({
    isMobileViewport: false,
    prefersReducedMotion: false,
    videoFailed: false,
    config: SAMPLE_CONFIG,
  });
  assert.equal(desktop.mode, 'video');
  assert.equal(desktop.activeVideoSrc, '/assets/video/ata-intro-desktop.mp4');
  assert.equal(desktop.maxDurationMs, INTRO_MAX_DURATION_MS);

  const mobile = selectIntroMedia({
    isMobileViewport: true,
    prefersReducedMotion: false,
    videoFailed: false,
    config: SAMPLE_CONFIG,
  });
  assert.equal(mobile.mode, 'video');
  assert.equal(mobile.activeVideoSrc, '/assets/video/ata-intro-mobile.mp4');
});

test('selectIntroMedia falls back cleanly on video error, missing video asset, or reduced motion', () => {
  const errored = selectIntroMedia({
    isMobileViewport: true,
    prefersReducedMotion: false,
    videoFailed: true,
    config: SAMPLE_CONFIG,
  });
  assert.equal(errored.mode, 'fallback-stage');
  assert.equal(errored.activeVideoSrc, null);
  assert.equal(errored.posterSrc, SAMPLE_CONFIG.posterSrc);

  const unconfigured = selectIntroMedia({
    isMobileViewport: false,
    prefersReducedMotion: false,
    videoFailed: false,
    config: {
      desktopVideoSrc: null,
      mobileVideoSrc: null,
      posterSrc: SAMPLE_CONFIG.posterSrc,
      maxDurationMs: 5000,
    },
  });
  assert.equal(unconfigured.mode, 'fallback-stage');
  assert.equal(unconfigured.activeVideoSrc, null);

  const reduced = selectIntroMedia({
    isMobileViewport: false,
    prefersReducedMotion: true,
    videoFailed: false,
    config: SAMPLE_CONFIG,
  });
  assert.equal(reduced.mode, 'reduced-motion');
  assert.equal(reduced.activeVideoSrc, null);
});

test('getIntroActFromElapsed advances monotonically within 5000ms without jumps', () => {
  assert.equal(getIntroActFromElapsed(0), 1);
  assert.equal(getIntroActFromElapsed(950), 1);
  assert.equal(getIntroActFromElapsed(1000), 2);
  assert.equal(getIntroActFromElapsed(2799), 2);
  assert.equal(getIntroActFromElapsed(2800), 3);
  assert.equal(getIntroActFromElapsed(4249), 3);
  assert.equal(getIntroActFromElapsed(4250), 4);
});

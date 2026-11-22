import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_MAX_DURATION_MS,
  getIntroActFromElapsed,
  selectIntroMedia,
  type IntroMediaConfig,
} from './introConfig.ts';

const SAMPLE_CONFIG: IntroMediaConfig = {
  desktopVideoSrc: '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4',
  mobileVideoSrc: '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4',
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
  assert.equal(desktop.activeVideoSrc, '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4');
  assert.equal(desktop.maxDurationMs, INTRO_MAX_DURATION_MS);

  const mobile = selectIntroMedia({
    isMobileViewport: true,
    prefersReducedMotion: false,
    videoFailed: false,
    config: SAMPLE_CONFIG,
  });
  assert.equal(mobile.mode, 'video');
  assert.equal(mobile.activeVideoSrc, '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4');
});

test('selectIntroMedia skips cleanly to homepage on video error or missing source (zero static images)', () => {
  const errored = selectIntroMedia({
    isMobileViewport: true,
    prefersReducedMotion: false,
    videoFailed: true,
    config: SAMPLE_CONFIG,
  });
  assert.equal(errored.mode, 'skip-to-home');
  assert.equal(errored.activeVideoSrc, null);

  const unconfigured = selectIntroMedia({
    isMobileViewport: false,
    prefersReducedMotion: false,
    videoFailed: false,
    config: {
      desktopVideoSrc: null,
      mobileVideoSrc: null,
      maxDurationMs: 5000,
    },
  });
  assert.equal(unconfigured.mode, 'skip-to-home');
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

test('production INTRO_MEDIA configures finalized 1080p MP4 path without static poster', async () => {
  const { INTRO_MEDIA } = await import('../data/catalog.ts');
  const active = selectIntroMedia({
    isMobileViewport: false,
    prefersReducedMotion: false,
    videoFailed: false,
    config: INTRO_MEDIA,
  });
  assert.equal(active.mode, 'video');
  assert.equal(active.activeVideoSrc, '/assets/aistudio/video_1080p_clean_audio_3a7f65c2.mp4');
  assert.equal('posterSrc' in INTRO_MEDIA, false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBlueprintState } from './blueprintTimeline';

test('computeBlueprintState materializes from cyan wireframe into solid 3D body smoothly', () => {
  const t0 = computeBlueprintState(0, false, 'auto');
  assert.equal(t0.stage, 'wireframe-materialize');
  assert.equal(t0.solidReveal, 0);
  assert.equal(t0.explodeFactor, 0);

  const tEarly = computeBlueprintState(0.5, false, 'auto');
  assert.ok(tEarly.wireframeOpacity > 0.5);
  assert.equal(tEarly.solidReveal, 0);

  const tSolid = computeBlueprintState(2.4, false, 'auto');
  assert.equal(tSolid.solidReveal, 1);
  assert.equal(tSolid.blueprintDrawProgress, 1);
});

test('computeBlueprintState cycles scan beam and exploded view smoothly and returns to assembled', () => {
  const duringScan = computeBlueprintState(3.2, false, 'auto'); // cycleSec = 1.0
  assert.equal(duringScan.stage, 'solid-scan');
  assert.ok(duringScan.scanBeamOpacity > 0.2);

  const duringExplode = computeBlueprintState(6.7, false, 'auto'); // cycleSec = 4.5 (peak hold)
  assert.equal(duringExplode.stage, 'exploded-inspect');
  assert.equal(duringExplode.explodeFactor, 1);

  const returned = computeBlueprintState(9.7, false, 'auto'); // cycleSec = 7.5
  assert.equal(returned.explodeFactor, 0);
});

test('computeBlueprintState respects prefers-reduced-motion with zero floating or scan loops', () => {
  const reduced = computeBlueprintState(4.5, true, 'auto');
  assert.equal(reduced.floatY, 0);
  assert.equal(reduced.baseYawOffset, 0);
  assert.equal(reduced.scanBeamOpacity, 0);
  assert.equal(reduced.solidReveal, 1);
  assert.equal(reduced.blueprintDrawProgress, 1);

  const reducedExploded = computeBlueprintState(1.0, true, 'exploded');
  assert.ok(reducedExploded.explodeFactor > 0.8);
  assert.equal(reducedExploded.floatY, 0);
});

test('computeBlueprintState defaults to grounded assembled mode without auto-explode loops', () => {
  const assembledAt5s = computeBlueprintState(5.0, false);
  assert.equal(assembledAt5s.solidReveal, 1);
  assert.equal(assembledAt5s.explodeFactor, 0);
  assert.equal(assembledAt5s.stage, 'assembled-idle');
});

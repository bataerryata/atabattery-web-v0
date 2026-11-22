/**
 * Pure choreography timeline calculations for the 3D ATA Energy Blueprint.
 * Decoupled from WebGL rendering so animation phasing and reduced-motion rules
 * can be unit-tested deterministically.
 */

export interface BlueprintChoreographyState {
  /** 0 -> 1 wireframe technical outline visibility */
  wireframeOpacity: number;
  /** 0 -> 1 solid PBR casing/body materialization factor */
  solidReveal: number;
  /** -1 -> +1 normalized vertical position of the cyan scanning beam */
  scanBeamNormalizedY: number;
  /** 0 -> 1 intensity of the scanning beam */
  scanBeamOpacity: number;
  /** 0 -> 1 progress for blueprint dimension lines & callout traces */
  blueprintDrawProgress: number;
  /** 0 -> 1 exploded-view separation factor (plates, lid, terminals) */
  explodeFactor: number;
  /** Subtle vertical float offset in 3D world units */
  floatY: number;
  /** Subtle horizontal turntable oscillation in radians */
  baseYawOffset: number;
  /** Current descriptive stage for accessibility / testing inspection */
  stage: 'wireframe-materialize' | 'solid-scan' | 'exploded-inspect' | 'assembled-idle';
}

export type BlueprintInspectionMode = 'auto' | 'wireframe' | 'exploded';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Cycle duration after initial materialization (in seconds).
 * Sequence:
 * - 0.0s .. 2.2s : Thin cyan wireframe traces materialize, solid PBR smoothly fades in (0.8s..2.2s), blueprint lines draw.
 * - 2.2s .. 11.2s repeating 9.0s engineering cycle:
 *   - 0.0..2.6s: Vertical cyan scan beam sweeps down/up across the battery
 *   - 2.2..6.2s: Internal layers (top lid, terminals, expanded-metal grids & separators) separate into exploded view and smoothly return
 *   - Gentle continuous float & subtle turntable breath throughout
 */
export function computeBlueprintState(
  elapsedSeconds: number,
  prefersReducedMotion: boolean,
  mode: BlueprintInspectionMode = 'auto',
): BlueprintChoreographyState {
  if (prefersReducedMotion) {
    return {
      wireframeOpacity: mode === 'wireframe' ? 0.92 : 0.24,
      solidReveal: mode === 'wireframe' ? 0.14 : 1,
      scanBeamNormalizedY: 0,
      scanBeamOpacity: 0,
      blueprintDrawProgress: 1,
      explodeFactor: mode === 'exploded' ? 0.9 : 0,
      floatY: 0,
      baseYawOffset: 0,
      stage: mode === 'exploded' ? 'exploded-inspect' : 'assembled-idle',
    };
  }

  const t = Math.max(0, elapsedSeconds);

  // Initial 0 -> 2.2s materialization from thin cyan wireframe to full 3D PBR body
  const introWireframe = smoothstep(0.0, 0.75, t);
  const introSolid = smoothstep(0.65, 2.2, t);
  const introBlueprint = smoothstep(0.45, 2.35, t);

  if (mode === 'wireframe') {
    return {
      wireframeOpacity: 0.92,
      solidReveal: 0.16,
      scanBeamNormalizedY: Math.sin(t * 1.4),
      scanBeamOpacity: 0.65,
      blueprintDrawProgress: 1,
      explodeFactor: 0.28 + 0.12 * Math.sin(t * 0.9),
      floatY: Math.sin(t * 1.1) * 0.055,
      baseYawOffset: Math.sin(t * 0.42) * 0.16,
      stage: 'wireframe-materialize',
    };
  }

  if (mode === 'exploded') {
    return {
      wireframeOpacity: 0.34,
      solidReveal: 1,
      scanBeamNormalizedY: Math.sin(t * 1.1),
      scanBeamOpacity: 0.45,
      blueprintDrawProgress: 1,
      explodeFactor: 0.92,
      floatY: Math.sin(t * 1.05) * 0.05,
      baseYawOffset: Math.sin(t * 0.38) * 0.14,
      stage: 'exploded-inspect',
    };
  }

  // Continuous 9.0s engineering cycle after initial materialization
  const cycleSec = t < 2.2 ? 0 : (t - 2.2) % 9.0;

  // Scan beam runs smoothly across 0.2s..2.8s of each cycle (and once during intro 1.2s..2.2s)
  let scanBeamNormalizedY = 1.05;
  let scanBeamOpacity = 0;
  if (t >= 1.1 && t < 2.2) {
    const p = (t - 1.1) / 1.1;
    scanBeamNormalizedY = 1 - 2 * p;
    scanBeamOpacity = Math.sin(p * Math.PI) * 0.85;
  } else if (t >= 2.2 && cycleSec >= 0.1 && cycleSec <= 2.7) {
    const p = (cycleSec - 0.1) / 2.6;
    scanBeamNormalizedY = 1 - 2 * p;
    scanBeamOpacity = Math.sin(p * Math.PI) * 0.88;
  }

  // Exploded view separates smoothly between 2.4s..4.3s, holds, and returns between 4.8s..6.8s
  let explodeFactor = 0;
  if (t >= 2.2) {
    if (cycleSec >= 2.3 && cycleSec < 4.3) {
      explodeFactor = smoothstep(2.3, 4.1, cycleSec);
    } else if (cycleSec >= 4.3 && cycleSec < 5.0) {
      explodeFactor = 1;
    } else if (cycleSec >= 5.0 && cycleSec < 7.0) {
      explodeFactor = 1 - smoothstep(5.0, 6.8, cycleSec);
    }
  }

  const wireframeOpacity =
    t < 2.2
      ? introWireframe * (1 - 0.72 * introSolid)
      : 0.24 + 0.16 * explodeFactor + 0.14 * scanBeamOpacity;

  let stage: BlueprintChoreographyState['stage'] = 'assembled-idle';
  if (t < 2.0 && introSolid < 0.85) {
    stage = 'wireframe-materialize';
  } else if (explodeFactor > 0.15) {
    stage = 'exploded-inspect';
  } else if (scanBeamOpacity > 0.15) {
    stage = 'solid-scan';
  }

  return {
    wireframeOpacity: clamp01(wireframeOpacity),
    solidReveal: clamp01(introSolid),
    scanBeamNormalizedY,
    scanBeamOpacity: clamp01(scanBeamOpacity),
    blueprintDrawProgress: clamp01(introBlueprint),
    explodeFactor: clamp01(explodeFactor),
    floatY: Math.sin(t * 1.1) * 0.055,
    baseYawOffset: Math.sin(t * 0.38) * 0.15,
    stage,
  };
}

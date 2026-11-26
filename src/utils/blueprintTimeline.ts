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

export type BlueprintInspectionMode = 'assembled' | 'exploded' | 'wireframe' | 'auto';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/**
 * Pure choreography computation for the interactive 3D battery display.
 * Default 'assembled' mode cleanly materializes into a grounded interactive model
 * without unsolicited auto-explode demo loops; 'exploded' separates internal layers
 * on user action or part inspection.
 */
export function computeBlueprintState(
  elapsedSeconds: number,
  prefersReducedMotion: boolean,
  mode: BlueprintInspectionMode = 'assembled',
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

  const introWireframe = smoothstep(0.0, 0.75, t);
  const introSolid = smoothstep(0.65, 2.2, t);
  const introBlueprint = smoothstep(0.45, 2.35, t);

  if (mode === 'wireframe') {
    return {
      wireframeOpacity: 0.92,
      solidReveal: 0.16,
      scanBeamNormalizedY: Math.sin(t * 1.4),
      scanBeamOpacity: 0.5,
      blueprintDrawProgress: 1,
      explodeFactor: 0.28 + 0.08 * Math.sin(t * 0.9),
      floatY: Math.sin(t * 1.0) * 0.045,
      baseYawOffset: Math.sin(t * 0.35) * 0.12,
      stage: 'wireframe-materialize',
    };
  }

  if (mode === 'exploded') {
    return {
      wireframeOpacity: 0.32,
      solidReveal: 1,
      scanBeamNormalizedY: Math.sin(t * 1.0),
      scanBeamOpacity: 0.3,
      blueprintDrawProgress: 1,
      explodeFactor: 0.9,
      floatY: Math.sin(t * 1.0) * 0.045,
      baseYawOffset: Math.sin(t * 0.32) * 0.12,
      stage: 'exploded-inspect',
    };
  }

  if (mode === 'assembled') {
    const wireframeOpacity =
      t < 2.2 ? introWireframe * (1 - 0.72 * introSolid) : 0.24;
    return {
      wireframeOpacity: clamp01(wireframeOpacity),
      solidReveal: clamp01(introSolid),
      scanBeamNormalizedY: t < 2.2 ? 1 - 2 * clamp01((t - 1.1) / 1.1) : 1.05,
      scanBeamOpacity:
        t >= 1.1 && t < 2.2 ? Math.sin(clamp01((t - 1.1) / 1.1) * Math.PI) * 0.75 : 0,
      blueprintDrawProgress: clamp01(introBlueprint),
      explodeFactor: 0,
      floatY: Math.sin(t * 1.0) * 0.045,
      baseYawOffset: Math.sin(t * 0.32) * 0.12,
      stage: t < 2.0 && introSolid < 0.85 ? 'wireframe-materialize' : 'assembled-idle',
    };
  }

  // Legacy 'auto' timeline retained for pure state compatibility
  const cycleSec = t < 2.2 ? 0 : (t - 2.2) % 9.0;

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

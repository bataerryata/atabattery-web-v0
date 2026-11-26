import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Box, Layers, X } from 'lucide-react';
import {
  computeBlueprintState,
  type BlueprintChoreographyState,
  type BlueprintInspectionMode,
} from '../utils/blueprintTimeline';

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createExpandedGridTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4e6378';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#9db5cb';
    ctx.lineWidth = 3;
    const step = 32;
    for (let y = -step; y < 256 + step; y += step) {
      for (let x = -step; x < 256 + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + step * 0.5, y);
        ctx.lineTo(x + step, y + step * 0.5);
        ctx.lineTo(x + step * 0.5, y + step);
        ctx.lineTo(x, y + step * 0.5);
        ctx.closePath();
        ctx.stroke();
      }
    }
    // Busbar rim stripe
    ctx.fillStyle = '#8fa4b8';
    ctx.fillRect(0, 0, 256, 18);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function createBatteryLabelTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#041221';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle metallic border
    ctx.strokeStyle = '#00D2F8';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 236);

    // Restrained gold accent line
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(28, 36, 110, 4);

    ctx.fillStyle = '#F2F6F8';
    ctx.font = 'bold 46px "Space Grotesk", sans-serif';
    ctx.fillText('ATA BATTERY', 28, 102);

    ctx.fillStyle = '#00D2F8';
    ctx.font = '600 24px "Space Grotesk", sans-serif';
    ctx.fillText('12V · AUTOMOTIVE & HEAVY-DUTY', 28, 148);

    ctx.fillStyle = '#8294A6';
    ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText('ZIMA · ASA SUPPLY PORTFOLIO', 28, 204);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0, 210, 248, 0.34)');
    grad.addColorStop(0.45, 'rgba(0, 210, 248, 0.12)');
    grad.addColorStop(1, 'rgba(0, 210, 248, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createParticleDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.65)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type BatteryPartKey = 'casing' | 'plates' | 'terminals';

const BATTERY_PARTS: Record<
  BatteryPartKey,
  { titleFa: string; detailFa: string }
> = {
  casing: {
    titleFa: 'بدنه و قالب',
    detailFa: 'قالب استاندارد سواری (L2/L3) و سنگین (سری B) با پایه نگه‌دارنده B13 یا B00.',
  },
  plates: {
    titleFa: 'صفحات داخلی',
    detailFa: 'صفحات اکسپند شده سرب-کلسیم در ۶ سلول برای پایداری ولتاژ هنگام استارت.',
  },
  terminals: {
    titleFa: 'درپوش و قطب‌ها',
    detailFa: 'درپوش سیلد (MF) یا قابل سرویس در مدل‌های سنگین همراه با قطب استاندارد T1.',
  },
};

export const AtaEnergyBlueprint3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const svgLinesRef = useRef<SVGSVGElement | null>(null);
  const modeRef = useRef<BlueprintInspectionMode>('assembled');
  const activePartRef = useRef<BatteryPartKey | null>(null);
  const pinnedPartRef = useRef<BatteryPartKey | null>(null);
  const pointerActiveRef = useRef<boolean>(false);
  const isVisibleRef = useRef<boolean>(true);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const reducedMotionRef = useRef<boolean>(
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const requestRenderRef = useRef<(() => void) | null>(null);

  const [inspectionMode, setInspectionMode] = useState<BlueprintInspectionMode>('assembled');
  const [stage, setStage] = useState<BlueprintChoreographyState['stage']>('wireframe-materialize');
  const [pointerActive, setPointerActive] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<BatteryPartKey | null>(null);
  const [pinnedPart, setPinnedPart] = useState<BatteryPartKey | null>(null);
  const activePart = pinnedPart ?? hoveredPart;
  const [webglFallback, setWebglFallback] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );

  useEffect(() => {
    modeRef.current = inspectionMode;
    requestRenderRef.current?.();
  }, [inspectionMode]);

  useEffect(() => {
    activePartRef.current = activePart;
    pinnedPartRef.current = pinnedPart;
    requestRenderRef.current?.();
  }, [activePart, pinnedPart]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const onMotion = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      setPrefersReducedMotion(e.matches);
      requestRenderRef.current?.();
    };
    const onMobile = (e: MediaQueryListEvent) => setIsCompactViewport(e.matches);
    motionMq.addEventListener('change', onMotion);
    mobileMq.addEventListener('change', onMobile);
    return () => {
      motionMq.removeEventListener('change', onMotion);
      mobileMq.removeEventListener('change', onMobile);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(300, rect.width || 600);
    const height = Math.max(260, rect.height || 380);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030b14, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const getCompactAspectScale = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      return aspect < 1.65 ? 1.65 / Math.max(1.15, aspect) : 1;
    };
    const initialScale = getCompactAspectScale(width, height);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(5.05 * initialScale, 3.25 * initialScale, 7.1 * initialScale);
    camera.lookAt(0, 0.06, 0);

    // Balanced studio lighting rig with cyan & restrained metallic-gold sweep reflections
    const hemiLight = new THREE.HemisphereLight(0x74e5ff, 0x040b14, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.25);
    keyLight.position.set(4.5, 6.2, 4.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const cyanRimLight = new THREE.DirectionalLight(0x00d2f8, 2.35);
    cyanRimLight.position.set(-4.5, 2.6, -3.5);
    scene.add(cyanRimLight);

    const turquoiseSweepLight = new THREE.PointLight(0x00e5ff, 2.6, 10, 1.5);
    turquoiseSweepLight.position.set(2.2, 1.4, 2.4);
    scene.add(turquoiseSweepLight);

    const goldSweepLight = new THREE.PointLight(0xd4af37, 2.1, 9, 1.5);
    goldSweepLight.position.set(-2.3, 1.1, 2.0);
    scene.add(goldSweepLight);

    // Track disposable resources cleanly
    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    const gridTex = track(createExpandedGridTexture(renderer));
    const labelTex = track(createBatteryLabelTexture(renderer));
    const glowTex = track(createRadialGlowTexture());
    const dotTex = track(createParticleDotTexture());

    // PBR materials (with transparent reveal control for Phase 1 wireframe -> solid materialization)
    const caseMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0a1a2c,
        roughness: 0.44,
        metalness: 0.16,
        clearcoat: 0.45,
        clearcoatRoughness: 0.24,
        transparent: true,
        opacity: 1,
      }),
    );

    const flangeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x13263a,
        roughness: 0.52,
        metalness: 0.28,
        transparent: true,
        opacity: 1,
      }),
    );

    const partitionMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d263d,
        roughness: 0.48,
        metalness: 0.18,
        transparent: true,
        opacity: 0.58,
      }),
    );

    const glassCutawayMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0d2d44,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );

    const lidMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0e2338,
        roughness: 0.32,
        metalness: 0.2,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
        transparent: true,
        opacity: 1,
      }),
    );

    // Alternating Negative (cool silver-lead Ca/Ca grid) & Positive (warm PbO2 bronze-slate grid) plates
    const negPlateMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd4e2ef,
        map: gridTex,
        roughness: 0.3,
        metalness: 0.82,
        transparent: true,
        opacity: 1,
      }),
    );

    const posPlateMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc89a64,
        map: gridTex,
        roughness: 0.4,
        metalness: 0.66,
        transparent: true,
        opacity: 1,
      }),
    );

    // Distinct microporous PE/AGM envelope separators between positive & negative plates
    const separatorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x129ebd,
        emissive: 0x053a4a,
        emissiveIntensity: 0.42,
        roughness: 0.52,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92,
      }),
    );

    const goldTerminalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4af37,
        metalness: 0.94,
        roughness: 0.18,
        anisotropy: 0.8,
        transparent: true,
        opacity: 1,
      }),
    );

    const cyanCollarMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2ecae8,
        metalness: 0.86,
        roughness: 0.22,
        transparent: true,
        opacity: 1,
      }),
    );

    const negativePostMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x9ab3c7,
        metalness: 0.9,
        roughness: 0.2,
        anisotropy: 0.7,
        transparent: true,
        opacity: 1,
      }),
    );

    const labelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: labelTex,
        roughness: 0.32,
        metalness: 0.15,
        transparent: true,
        opacity: 1,
      }),
    );

    const wireMat = track(
      new THREE.LineBasicMaterial({
        color: 0x00d2f8,
        transparent: true,
        opacity: 0.85,
      }),
    );

    const wireSepMat = track(
      new THREE.LineBasicMaterial({
        color: 0x55e2ff,
        transparent: true,
        opacity: 0.55,
      }),
    );

    const wireGoldMat = track(
      new THREE.LineBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.72,
      }),
    );

    const solidMaterials: THREE.Material[] = [
      caseMat,
      flangeMat,
      partitionMat,
      glassCutawayMat,
      lidMat,
      negPlateMat,
      posPlateMat,
      separatorMat,
      goldTerminalMat,
      cyanCollarMat,
      negativePostMat,
      labelMat,
    ];

    // Helper to add crisp cyan/gold wireframe edges onto any mesh geometry
    const attachWireframe = (
      parent: THREE.Object3D,
      geometry: THREE.BufferGeometry,
      pos: [number, number, number] = [0, 0, 0],
      gold = false,
    ) => {
      const edges = track(new THREE.EdgesGeometry(geometry, 24));
      const lines = new THREE.LineSegments(edges, gold ? wireGoldMat : wireMat);
      lines.position.set(pos[0], pos[1], pos[2]);
      parent.add(lines);
    };

    // Helper to build a single merged LineSegments wireframe for repeated plate/separator boxes
    const buildBoxesWireGeometry = (
      boxes: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }>,
    ): THREE.BufferGeometry => {
      const positions = new Float32Array(boxes.length * 72);
      let offset = 0;
      const pushEdge = (
        x1: number,
        y1: number,
        z1: number,
        x2: number,
        y2: number,
        z2: number,
      ) => {
        positions[offset++] = x1;
        positions[offset++] = y1;
        positions[offset++] = z1;
        positions[offset++] = x2;
        positions[offset++] = y2;
        positions[offset++] = z2;
      };
      for (const b of boxes) {
        const x0 = b.x - b.w * 0.5;
        const x1 = b.x + b.w * 0.5;
        const y0 = b.y - b.h * 0.5;
        const y1 = b.y + b.h * 0.5;
        const z0 = b.z - b.d * 0.5;
        const z1 = b.z + b.d * 0.5;
        // 4 bottom edges
        pushEdge(x0, y0, z0, x1, y0, z0);
        pushEdge(x1, y0, z0, x1, y0, z1);
        pushEdge(x1, y0, z1, x0, y0, z1);
        pushEdge(x0, y0, z1, x0, y0, z0);
        // 4 top edges
        pushEdge(x0, y1, z0, x1, y1, z0);
        pushEdge(x1, y1, z0, x1, y1, z1);
        pushEdge(x1, y1, z1, x0, y1, z1);
        pushEdge(x0, y1, z1, x0, y1, z0);
        // 4 vertical edges
        pushEdge(x0, y0, z0, x0, y1, z0);
        pushEdge(x1, y0, z0, x1, y1, z0);
        pushEdge(x1, y0, z1, x1, y1, z1);
        pushEdge(x0, y0, z1, x0, y1, z1);
      }
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return geo;
    };

    // === Composite 3D Automotive Battery Group (True Hollow Multi-Chamber Cutaway) ===
    const batteryRoot = new THREE.Group();
    scene.add(batteryRoot);

    // 1. Open-Interior Lower Casing + Hold-Down Base Flange (B13) + 6-Cell Partition Baffles + Cutaway Window
    const lowerCaseGroup = new THREE.Group();
    batteryRoot.add(lowerCaseGroup);

    const baseFlangeGeo = track(new THREE.BoxGeometry(2.68, 0.12, 1.72));
    const baseFlange = new THREE.Mesh(baseFlangeGeo, flangeMat);
    baseFlange.position.set(0, -0.78, 0);
    lowerCaseGroup.add(baseFlange);
    attachWireframe(lowerCaseGroup, baseFlangeGeo, [0, -0.78, 0], true);

    // Hollow basin floor slab (top surface at y = -0.64) + mud-rest sediment support rails (top at y = -0.60)
    const floorSlabGeo = track(new THREE.BoxGeometry(2.5, 0.08, 1.54));
    const floorSlab = new THREE.Mesh(floorSlabGeo, caseMat);
    floorSlab.position.set(0, -0.68, 0);
    lowerCaseGroup.add(floorSlab);
    attachWireframe(lowerCaseGroup, floorSlabGeo, [0, -0.68, 0]);

    const mudRestGeo = track(new THREE.BoxGeometry(2.26, 0.04, 0.08));
    [-0.36, 0.36].forEach((zPos) => {
      const rest = new THREE.Mesh(mudRestGeo, flangeMat);
      rest.position.set(0, -0.62, zPos);
      lowerCaseGroup.add(rest);
    });

    // Thin rear polymer wall (inner face at z = -0.68, outer face at z = -0.77, height = 1.16)
    const rearWallGeo = track(new THREE.BoxGeometry(2.5, 1.16, 0.09));
    const rearWall = new THREE.Mesh(rearWallGeo, caseMat);
    rearWall.position.set(0, -0.06, -0.725);
    lowerCaseGroup.add(rearWall);
    attachWireframe(lowerCaseGroup, rearWallGeo, [0, -0.06, -0.725]);

    // Left & right full-depth end walls (inner faces at x = ±1.14, outer faces at x = ±1.25)
    const endWallGeo = track(new THREE.BoxGeometry(0.11, 1.16, 1.45));
    const leftWall = new THREE.Mesh(endWallGeo, caseMat);
    leftWall.position.set(-1.195, -0.06, 0.045);
    const rightWall = new THREE.Mesh(endWallGeo, caseMat);
    rightWall.position.set(1.195, -0.06, 0.045);
    lowerCaseGroup.add(leftWall, rightWall);
    attachWireframe(lowerCaseGroup, endWallGeo, [-1.195, -0.06, 0.045]);
    attachWireframe(lowerCaseGroup, endWallGeo, [1.195, -0.06, 0.045]);

    // Slim lower front apron + front cutaway bezel framing an unobstructed tall inspection window
    const lowerApronGeo = track(new THREE.BoxGeometry(2.28, 0.24, 0.08));
    const lowerApron = new THREE.Mesh(lowerApronGeo, caseMat);
    lowerApron.position.set(0, -0.52, 0.73);
    lowerCaseGroup.add(lowerApron);
    attachWireframe(lowerCaseGroup, lowerApronGeo, [0, -0.52, 0.73]);

    const topRimGeo = track(new THREE.BoxGeometry(2.28, 0.06, 0.08));
    const topRim = new THREE.Mesh(topRimGeo, caseMat);
    topRim.position.set(0, 0.49, 0.73);
    lowerCaseGroup.add(topRim);
    attachWireframe(lowerCaseGroup, topRimGeo, [0, 0.49, 0.73]);

    // 5 internal inter-cell partition baffles dividing the hollow basin into 6 clear chambers
    const cellWidth = 0.38; // 6 * 0.38 = 2.28 -> x in [-1.14, +1.14]
    const partitionGeo = track(new THREE.BoxGeometry(0.022, 1.08, 1.32));
    for (let p = 0; p < 5; p++) {
      const px = -0.76 + p * cellWidth;
      const baffle = new THREE.Mesh(partitionGeo, partitionMat);
      baffle.position.set(px, -0.1, -0.02);
      baffle.renderOrder = 2;
      lowerCaseGroup.add(baffle);
      attachWireframe(lowerCaseGroup, partitionGeo, [px, -0.1, -0.02]);
    }

    // Front cutaway glass inspection panel + slim lower nameplate strip
    const windowGeo = track(new THREE.BoxGeometry(2.26, 0.86, 0.03));
    const windowPane = new THREE.Mesh(windowGeo, glassCutawayMat);
    windowPane.position.set(0, 0.03, 0.73);
    windowPane.renderOrder = 4;
    lowerCaseGroup.add(windowPane);
    attachWireframe(lowerCaseGroup, windowGeo, [0, 0.03, 0.73]);

    const frontBadgeGeo = track(new THREE.BoxGeometry(2.14, 0.2, 0.03));
    const frontBadge = new THREE.Mesh(frontBadgeGeo, labelMat);
    frontBadge.position.set(0, -0.52, 0.775);
    lowerCaseGroup.add(frontBadge);

    // Molded external polymer ribs
    const ribGeo = track(new THREE.BoxGeometry(0.08, 1.12, 0.08));
    [-1.27, 1.27].forEach((xPos) => {
      [-0.45, 0, 0.45].forEach((zPos) => {
        const rib = new THREE.Mesh(ribGeo, flangeMat);
        rib.position.set(xPos, -0.06, zPos);
        lowerCaseGroup.add(rib);
      });
    });

    // 2. Complete Full-Compartment Alternating Lead Plates, Separators & Cast-On Straps (Explodable Layer 1)
    const internalPlatesGroup = new THREE.Group();
    batteryRoot.add(internalPlatesGroup);

    const numCells = 6;
    const negPerCell = 5;
    const posPerCell = 4;
    const sepPerCell = 8;

    const plateH = 0.92; // Spans y in [-0.58, +0.34] cleanly above mud-rests & inside 1.16 chamber height
    const plateD = 1.22; // Full interior chamber Z depth (z in [-0.61, +0.61])
    const plateT = 0.015;
    const plateCenterY = -0.12;

    const sepH = 0.96; // Protrudes slightly above & below lead grid for clear visual separation
    const sepD = 1.27; // Protrudes forward & back beyond plate edges
    const sepT = 0.008;
    const sepCenterY = -0.115;

    const lugW = 0.016;
    const lugH = 0.13;
    const lugD = 0.14;
    const lugCenterY = 0.39;

    const plateBaseGeo = track(new THREE.BoxGeometry(plateT, plateH, plateD));
    const sepBaseGeo = track(new THREE.BoxGeometry(sepT, sepH, sepD));
    const lugBaseGeo = track(new THREE.BoxGeometry(lugW, lugH, lugD));

    const negPlatesInst = new THREE.InstancedMesh(plateBaseGeo, negPlateMat, numCells * negPerCell);
    const posPlatesInst = new THREE.InstancedMesh(plateBaseGeo, posPlateMat, numCells * posPerCell);
    const sepInst = new THREE.InstancedMesh(sepBaseGeo, separatorMat, numCells * sepPerCell);
    const negLugsInst = new THREE.InstancedMesh(lugBaseGeo, negativePostMat, numCells * negPerCell);
    const posLugsInst = new THREE.InstancedMesh(lugBaseGeo, goldTerminalMat, numCells * posPerCell);

    negPlatesInst.frustumCulled = false;
    posPlatesInst.frustumCulled = false;
    sepInst.frustumCulled = false;
    negLugsInst.frustumCulled = false;
    posLugsInst.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const negWireBoxes: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];
    const posWireBoxes: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];
    const sepWireBoxes: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];

    let negIdx = 0;
    let posIdx = 0;
    let sepIdx = 0;

    const platePitch = 0.036; // 9 plates across 0.288 span -> 0.035 margin to each 0.358 chamber wall
    const strapFrontZ = 0.34;
    const strapBackZ = -0.34;
    const strapGeo = track(new THREE.BoxGeometry(0.305, 0.055, 0.15));
    const intercellBridgeGeo = track(new THREE.BoxGeometry(0.14, 0.052, 0.12));
    const riserPostGeo = track(new THREE.CylinderGeometry(0.055, 0.062, 0.28, 18));

    for (let cell = 0; cell < numCells; cell++) {
      const cx = -0.95 + cell * cellWidth;
      // Realistic serpentine series polarity per cell so Cell 0 Front (-) and Cell 5 Front (+) meet terminals
      const negZ = cell % 2 === 0 ? strapFrontZ : strapBackZ;
      const posZ = cell % 2 === 0 ? strapBackZ : strapFrontZ;

      // 9 alternating plates (-, +, -, +, -, +, -, +, -) with 8 interleaved separators
      for (let p = 0; p < 9; p++) {
        const px = cx + (p - 4) * platePitch;
        const isNegative = p % 2 === 0;

        dummy.position.set(px, plateCenterY, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();

        if (isNegative) {
          negPlatesInst.setMatrixAt(negIdx, dummy.matrix);
          negWireBoxes.push({ x: px, y: plateCenterY, z: 0, w: plateT, h: plateH, d: plateD });

          dummy.position.set(px, lugCenterY, negZ);
          dummy.updateMatrix();
          negLugsInst.setMatrixAt(negIdx, dummy.matrix);
          negIdx++;
        } else {
          posPlatesInst.setMatrixAt(posIdx, dummy.matrix);
          posWireBoxes.push({ x: px, y: plateCenterY, z: 0, w: plateT, h: plateH, d: plateD });

          dummy.position.set(px, lugCenterY, posZ);
          dummy.updateMatrix();
          posLugsInst.setMatrixAt(posIdx, dummy.matrix);
          posIdx++;
        }

        if (p < 8) {
          const sx = px + platePitch * 0.5;
          dummy.position.set(sx, sepCenterY, 0);
          dummy.updateMatrix();
          sepInst.setMatrixAt(sepIdx, dummy.matrix);
          sepWireBoxes.push({ x: sx, y: sepCenterY, z: 0, w: sepT, h: sepH, d: sepD });
          sepIdx++;
        }
      }

      // Cast-On-Strap (COS) collector busbars per polarity within each cell
      const negStrap = new THREE.Mesh(strapGeo, negativePostMat);
      negStrap.position.set(cx, 0.46, negZ);
      internalPlatesGroup.add(negStrap);
      attachWireframe(internalPlatesGroup, strapGeo, [cx, 0.46, negZ]);

      const posStrap = new THREE.Mesh(strapGeo, goldTerminalMat);
      posStrap.position.set(cx, 0.46, posZ);
      internalPlatesGroup.add(posStrap);
      attachWireframe(internalPlatesGroup, strapGeo, [cx, 0.46, posZ], true);

      // Inter-cell series weld bridge linking cell[i] (+) to cell[i+1] (-) across partition baffle
      if (cell < numCells - 1) {
        const bridgeX = -0.76 + cell * cellWidth;
        const bridge = new THREE.Mesh(
          intercellBridgeGeo,
          cell % 2 === 0 ? goldTerminalMat : negativePostMat,
        );
        bridge.position.set(bridgeX, 0.465, posZ);
        internalPlatesGroup.add(bridge);
        attachWireframe(internalPlatesGroup, intercellBridgeGeo, [bridgeX, 0.465, posZ], cell % 2 === 0);
      }
    }

    // Main terminal riser stubs linking Cell 0 (-) and Cell 5 (+) collector straps up toward SAE posts
    const negRiser = new THREE.Mesh(riserPostGeo, negativePostMat);
    negRiser.position.set(-0.88, 0.56, strapFrontZ);
    const posRiser = new THREE.Mesh(riserPostGeo, goldTerminalMat);
    posRiser.position.set(0.88, 0.56, strapFrontZ);
    internalPlatesGroup.add(negRiser, posRiser);

    negPlatesInst.instanceMatrix.needsUpdate = true;
    posPlatesInst.instanceMatrix.needsUpdate = true;
    sepInst.instanceMatrix.needsUpdate = true;
    negLugsInst.instanceMatrix.needsUpdate = true;
    posLugsInst.instanceMatrix.needsUpdate = true;

    negPlatesInst.computeBoundingSphere();
    posPlatesInst.computeBoundingSphere();
    sepInst.computeBoundingSphere();
    negLugsInst.computeBoundingSphere();
    posLugsInst.computeBoundingSphere();

    internalPlatesGroup.add(negPlatesInst, posPlatesInst, sepInst, negLugsInst, posLugsInst);

    // Wireframe edge overlays for all 54 plates & 48 separators (3 LineSegments draw calls total)
    internalPlatesGroup.add(new THREE.LineSegments(buildBoxesWireGeometry(negWireBoxes), wireMat));
    internalPlatesGroup.add(new THREE.LineSegments(buildBoxesWireGeometry(posWireBoxes), wireGoldMat));
    internalPlatesGroup.add(new THREE.LineSegments(buildBoxesWireGeometry(sepWireBoxes), wireSepMat));

    // 3. Top Manifold Lid & Vent Cap Rail (Explodable Layer 2)
    const topLidGroup = new THREE.Group();
    batteryRoot.add(topLidGroup);

    const mainLidGeo = track(new THREE.BoxGeometry(2.58, 0.2, 1.62));
    const mainLid = new THREE.Mesh(mainLidGeo, lidMat);
    mainLid.position.set(0, 0.62, 0);
    topLidGroup.add(mainLid);
    attachWireframe(topLidGroup, mainLidGeo, [0, 0.62, 0]);

    const manifoldRidgeGeo = track(new THREE.BoxGeometry(2.26, 0.1, 0.46));
    const manifoldRidge = new THREE.Mesh(manifoldRidgeGeo, flangeMat);
    manifoldRidge.position.set(0, 0.76, -0.22);
    topLidGroup.add(manifoldRidge);
    attachWireframe(topLidGroup, manifoldRidgeGeo, [0, 0.76, -0.22]);

    const ventCapGeo = track(new THREE.CylinderGeometry(0.082, 0.092, 0.04, 18));
    for (let i = 0; i < 6; i++) {
      const vx = -0.95 + i * cellWidth;
      const cap = new THREE.Mesh(ventCapGeo, caseMat);
      cap.position.set(vx, 0.81, -0.22);
      topLidGroup.add(cap);
      attachWireframe(topLidGroup, ventCapGeo, [vx, 0.81, -0.22]);
    }

    // 4. SAE Tapered Terminals (Explodable Layer 3: Gold Positive & Cyan-Titanium Negative)
    const terminalsGroup = new THREE.Group();
    batteryRoot.add(terminalsGroup);

    const collarGeo = track(new THREE.CylinderGeometry(0.145, 0.165, 0.07, 24));
    const postGeo = track(new THREE.CylinderGeometry(0.092, 0.108, 0.24, 24));

    // Positive (+) Gold Terminal
    const posCollar = new THREE.Mesh(collarGeo, goldTerminalMat);
    posCollar.position.set(0.88, 0.75, 0.44);
    const posPost = new THREE.Mesh(postGeo, goldTerminalMat);
    posPost.position.set(0.88, 0.89, 0.44);
    terminalsGroup.add(posCollar, posPost);
    attachWireframe(terminalsGroup, postGeo, [0.88, 0.89, 0.44], true);

    // Negative (-) Electric-Cyan Collar + Brushed Titanium Post
    const negCollar = new THREE.Mesh(collarGeo, cyanCollarMat);
    negCollar.position.set(-0.88, 0.75, 0.44);
    const negPost = new THREE.Mesh(postGeo, negativePostMat);
    negPost.position.set(-0.88, 0.89, 0.44);
    terminalsGroup.add(negCollar, negPost);
    attachWireframe(terminalsGroup, postGeo, [-0.88, 0.89, 0.44]);

    // 5. Luminous Cyan Scanning Beam Plane
    const scanBeamGroup = new THREE.Group();
    batteryRoot.add(scanBeamGroup);

    const scanRingGeo = track(new THREE.BoxGeometry(2.96, 0.032, 1.98));
    const scanPlaneMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00d2f8,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const scanBeamMesh = new THREE.Mesh(scanRingGeo, scanPlaneMat);
    scanBeamGroup.add(scanBeamMesh);

    const scanBorderGeo = track(new THREE.EdgesGeometry(track(new THREE.BoxGeometry(3.04, 0.015, 2.04))));
    const scanBorderMat = track(
      new THREE.LineBasicMaterial({
        color: 0x70ecff,
        transparent: true,
        opacity: 0.9,
      }),
    );
    scanBeamGroup.add(new THREE.LineSegments(scanBorderGeo, scanBorderMat));

    // 6. Subtle Cyan & Gold Ambient Light Points Floating Around Battery
    const pointCount = isCompactViewport ? 12 : 20;
    const cyanPointsPos = new Float32Array(pointCount * 3);
    const goldPointsPos = new Float32Array(Math.floor(pointCount / 2) * 3);

    for (let i = 0; i < pointCount; i++) {
      const angle = (i / pointCount) * Math.PI * 2;
      const radius = 1.95 + (i % 3) * 0.35;
      cyanPointsPos[i * 3] = Math.cos(angle) * radius;
      cyanPointsPos[i * 3 + 1] = -0.65 + ((i * 0.37) % 1.6);
      cyanPointsPos[i * 3 + 2] = Math.sin(angle) * radius * 0.72;
    }
    for (let i = 0; i < goldPointsPos.length / 3; i++) {
      const angle = (i / (goldPointsPos.length / 3)) * Math.PI * 2 + 0.4;
      const radius = 1.82 + (i % 2) * 0.32;
      goldPointsPos[i * 3] = Math.cos(angle) * radius;
      goldPointsPos[i * 3 + 1] = -0.4 + ((i * 0.51) % 1.3);
      goldPointsPos[i * 3 + 2] = Math.sin(angle) * radius * 0.7;
    }

    const cyanPtsGeo = track(new THREE.BufferGeometry());
    cyanPtsGeo.setAttribute('position', new THREE.BufferAttribute(cyanPointsPos, 3));
    const cyanPtsMat = track(
      new THREE.PointsMaterial({
        color: 0x00d2f8,
        map: dotTex,
        size: 0.14,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const cyanPoints = new THREE.Points(cyanPtsGeo, cyanPtsMat);
    scene.add(cyanPoints);

    const goldPtsGeo = track(new THREE.BufferGeometry());
    goldPtsGeo.setAttribute('position', new THREE.BufferAttribute(goldPointsPos, 3));
    const goldPtsMat = track(
      new THREE.PointsMaterial({
        color: 0xd4af37,
        map: dotTex,
        size: 0.12,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const goldPoints = new THREE.Points(goldPtsGeo, goldPtsMat);
    scene.add(goldPoints);

    // 7. Grounded Specular Contact Disc beneath Floating Battery
    const floorGlowGeo = track(new THREE.CircleGeometry(2.6, 40));
    const floorGlowMat = track(
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    const floorGlow = new THREE.Mesh(floorGlowGeo, floorGlowMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = -1.42;
    scene.add(floorGlow);

    // Tag physical 3D parts for lightweight raycast hover & click selection (skipping cutaway glass pane)
    const interactables: THREE.Object3D[] = [];
    const registerPartMeshes = (group: THREE.Group, partKey: BatteryPartKey, skipObj?: THREE.Object3D) => {
      group.traverse((child) => {
        if (child === skipObj) return;
        if ((child as THREE.Mesh).isMesh) {
          child.userData.partKey = partKey;
          interactables.push(child);
        }
      });
    };
    registerPartMeshes(lowerCaseGroup, 'casing', windowPane);
    registerPartMeshes(internalPlatesGroup, 'plates');
    registerPartMeshes(topLidGroup, 'terminals');
    registerPartMeshes(terminalsGroup, 'terminals');

    // Raycaster & pointer interaction (zero GC allocation in render loop)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothCyanBoost = 0;
    let downClientX = 0;
    let downClientY = 0;
    let lastPickedPart: BatteryPartKey | null = null;
    let lastPickCheckMs = 0;

    const pickPartAtEvent = (e: PointerEvent): BatteryPartKey | null => {
      const b = container.getBoundingClientRect();
      if (!b.width || !b.height) return null;
      pointerNdc.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - b.top) / b.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      const hitKey = hits[0]?.object?.userData?.partKey as BatteryPartKey | undefined;
      return hitKey ?? null;
    };

    const onPointerEnter = () => {
      pointerActiveRef.current = true;
      setPointerActive(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      downClientX = e.clientX;
      downClientY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      pointerActiveRef.current = true;
      setPointerActive(true);
      const b = container.getBoundingClientRect();
      if (!b.width || !b.height) return;
      if (!reducedMotionRef.current) {
        targetPointerX = ((e.clientX - b.left) / b.width - 0.5) * 2;
        targetPointerY = ((e.clientY - b.top) / b.height - 0.5) * 2;
      }
      const now = performance.now();
      if (now - lastPickCheckMs > 45) {
        lastPickCheckMs = now;
        const picked = pickPartAtEvent(e);
        container.style.cursor = picked ? 'pointer' : 'default';
        if (picked !== lastPickedPart) {
          lastPickedPart = picked;
          setHoveredPart(picked);
        }
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = Math.abs(e.clientX - downClientX);
      const dy = Math.abs(e.clientY - downClientY);
      if (dx > 8 || dy > 8) return;
      const picked = pickPartAtEvent(e);
      if (picked) {
        setPinnedPart((prev) => (prev === picked ? null : picked));
      } else if (pinnedPartRef.current !== null) {
        setPinnedPart(null);
      }
    };
    const onPointerLeave = () => {
      pointerActiveRef.current = false;
      setPointerActive(false);
      lastPickedPart = null;
      setHoveredPart(null);
      container.style.cursor = 'default';
      targetPointerX = 0;
      targetPointerY = 0;
    };

    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // State smoothing vars
    let smoothExplode = 0;
    let smoothCasingHighlight = 0;
    let smoothPlatesHighlight = 0;
    let smoothTerminalsHighlight = 0;
    let frameId = 0;
    let startTime = performance.now();
    let lastTime = startTime;
    let elapsedTotal = 0;
    let pausedAtMs: number | null = null;
    let lastStageSync = -1;
    let currentStage: BlueprintChoreographyState['stage'] = 'wireframe-materialize';
    let disposed = false;
    let loopRunning = false;

    const applySceneAtTime = (elapsed: number, delta: number, forceSync = false) => {
      const reduced = reducedMotionRef.current;
      const state = computeBlueprintState(elapsed, reduced, modeRef.current);
      const focusedPart = activePartRef.current;

      if (
        state.stage !== currentStage &&
        (forceSync || elapsed - lastStageSync > 0.12)
      ) {
        currentStage = state.stage;
        lastStageSync = elapsed;
        setStage(state.stage);
      }

      // Open exploded layer smoothly whenever user inspects internal plates or chooses exploded view
      const targetExplode =
        focusedPart === 'plates' ? Math.max(state.explodeFactor, 0.86) : state.explodeFactor;

      const dampLambda = reduced ? 60 : 6.0;
      smoothExplode = THREE.MathUtils.damp(smoothExplode, targetExplode, dampLambda, delta);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 4.5, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 4.5, delta);
      smoothCyanBoost = THREE.MathUtils.damp(
        smoothCyanBoost,
        pointerActiveRef.current || focusedPart !== null ? 1 : 0,
        5.5,
        delta,
      );

      smoothCasingHighlight = THREE.MathUtils.damp(
        smoothCasingHighlight,
        focusedPart === 'casing' ? 1 : 0,
        7.5,
        delta,
      );
      smoothPlatesHighlight = THREE.MathUtils.damp(
        smoothPlatesHighlight,
        focusedPart === 'plates' ? 1 : 0,
        7.5,
        delta,
      );
      smoothTerminalsHighlight = THREE.MathUtils.damp(
        smoothTerminalsHighlight,
        focusedPart === 'terminals' ? 1 : 0,
        7.5,
        delta,
      );

      // Materialization opacity ramp + part focus emissive highlights
      wireMat.opacity = Math.min(1, state.wireframeOpacity * (1 + 0.25 * smoothCyanBoost));
      wireSepMat.opacity = Math.min(
        1,
        state.wireframeOpacity * (0.68 + 0.28 * smoothPlatesHighlight),
      );
      wireGoldMat.opacity = Math.min(
        1,
        state.wireframeOpacity * (0.85 + 0.25 * Math.max(smoothTerminalsHighlight, smoothPlatesHighlight)),
      );
      cyanRimLight.intensity = 2.35 + 0.72 * smoothCyanBoost;
      turquoiseSweepLight.intensity = 2.6 + 0.75 * smoothCyanBoost;

      caseMat.emissive.setHex(0x006c8a);
      caseMat.emissiveIntensity = smoothCasingHighlight * 0.72;
      flangeMat.emissive.setHex(0x0088ab);
      flangeMat.emissiveIntensity = smoothCasingHighlight * 0.65;
      partitionMat.emissive.setHex(0x007799);
      partitionMat.emissiveIntensity = smoothCasingHighlight * 0.5;

      negPlateMat.emissive.setHex(0x008fb3);
      negPlateMat.emissiveIntensity = smoothPlatesHighlight * 0.75;
      posPlateMat.emissive.setHex(0xb88628);
      posPlateMat.emissiveIntensity = smoothPlatesHighlight * 0.65;
      separatorMat.emissive.setHex(0x06748f);
      separatorMat.emissiveIntensity = 0.42 + smoothPlatesHighlight * 0.85;

      lidMat.emissive.setHex(0x006c8a);
      lidMat.emissiveIntensity = smoothTerminalsHighlight * 0.68;
      goldTerminalMat.emissive.setHex(0xd4af37);
      goldTerminalMat.emissiveIntensity = smoothTerminalsHighlight * 0.72;
      cyanCollarMat.emissive.setHex(0x00d2f8);
      cyanCollarMat.emissiveIntensity = smoothTerminalsHighlight * 0.8;
      negativePostMat.emissive.setHex(0x00a8cc);
      negativePostMat.emissiveIntensity = smoothTerminalsHighlight * 0.62;

      const denseFillReveal =
        state.solidReveal < 0.35 ? 0 : Math.min(1, (state.solidReveal - 0.35) / 0.65);
      const showPlateSolids = denseFillReveal > 0.02;
      negPlatesInst.visible = showPlateSolids;
      posPlatesInst.visible = showPlateSolids;
      sepInst.visible = showPlateSolids;

      for (const m of solidMaterials) {
        if (m === glassCutawayMat) {
          m.opacity = 0.22 * denseFillReveal;
        } else if (m === partitionMat) {
          m.opacity = 0.58 * denseFillReveal;
        } else if (m === separatorMat) {
          m.opacity = 0.92 * denseFillReveal;
        } else if (m === negPlateMat || m === posPlateMat) {
          m.opacity = denseFillReveal;
        } else {
          m.opacity = state.solidReveal;
        }
      }

      internalPlatesGroup.position.y = smoothExplode * 1.18;
      topLidGroup.position.y = smoothExplode * 1.44;
      terminalsGroup.position.y = smoothExplode * 1.62;

      batteryRoot.position.y = 0.04 - smoothExplode * 0.28 + state.floatY;
      batteryRoot.rotation.y = -0.32 + state.baseYawOffset + smoothPointerX * 0.18;
      batteryRoot.rotation.x = 0.08 + smoothPointerY * 0.09;

      scanBeamGroup.visible = state.scanBeamOpacity > 0.02;
      scanBeamGroup.position.y =
        state.scanBeamNormalizedY * (0.94 + smoothExplode * 0.62) + smoothExplode * 0.58;
      scanPlaneMat.opacity = (0.45 + 0.12 * smoothCyanBoost) * state.scanBeamOpacity;
      scanBorderMat.opacity = 0.92 * state.scanBeamOpacity;

      if (svgLinesRef.current) {
        const drawProgress = state.blueprintDrawProgress;
        const drawEls = svgLinesRef.current.querySelectorAll<SVGGeometryElement>('[data-blueprint-draw]');
        drawEls.forEach((el) => {
          const len = Number(el.getAttribute('data-blueprint-draw')) || 120;
          el.style.strokeDasharray = `${len}`;
          el.style.strokeDashoffset = `${Math.max(0, len * (1 - drawProgress))}`;
        });
      }

      if (!reduced) {
        turquoiseSweepLight.position.x = Math.cos(elapsed * 0.55) * 2.5;
        turquoiseSweepLight.position.z = Math.sin(elapsed * 0.55) * 2.3;
        goldSweepLight.position.x = Math.cos(elapsed * 0.42 + Math.PI) * 2.4;
        goldSweepLight.position.z = Math.sin(elapsed * 0.42 + Math.PI) * 2.1;

        cyanPoints.rotation.y = elapsed * 0.07;
        goldPoints.rotation.y = -elapsed * 0.05;
        cyanPtsMat.opacity = 0.36 + 0.22 * Math.sin(elapsed * 1.3) + 0.14 * smoothCyanBoost;
        goldPtsMat.opacity = 0.28 + 0.2 * Math.cos(elapsed * 1.1);
      } else {
        cyanPtsMat.opacity = 0.35 + 0.12 * smoothCyanBoost;
        goldPtsMat.opacity = 0.28;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const fenceStart = performance.now();
        const poll = () => {
          if (disposed || !isVisibleRef.current) return;
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED && performance.now() - fenceStart < 250) {
            frameId = window.setTimeout(poll, 10);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 10);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed || !isVisibleRef.current) {
        loopRunning = false;
        return;
      }
      loopRunning = true;
      const now = performance.now();
      const delta = Math.min(0.25, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotionRef.current) {
        elapsedTotal = (now - startTime) / 1000;
      }

      applySceneAtTime(elapsedTotal, delta);
      renderer.render(scene, camera);

      if (reducedMotionRef.current) {
        loopRunning = false;
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    resumeLoopRef.current = () => {
      if (disposed || loopRunning || !isVisibleRef.current) return;
      if (pausedAtMs !== null) {
        startTime += performance.now() - pausedAtMs;
        pausedAtMs = null;
      }
      lastTime = performance.now();
      tick();
    };

    requestRenderRef.current = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.25, Math.max(0.016, (now - lastTime) / 1000));
      lastTime = now;
      if (!reducedMotionRef.current) {
        elapsedTotal = (now - startTime) / 1000;
      }
      applySceneAtTime(elapsedTotal, delta, true);
      renderer.render(scene, camera);
    };

    // Pause WebGL loop cleanly when blueprint scrolls off-screen (Part 6 performance)
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          const visible = entry.isIntersecting;
          isVisibleRef.current = visible;
          if (!visible) {
            pausedAtMs = performance.now();
            cancelAnimationFrame(frameId);
            clearTimeout(frameId);
            loopRunning = false;
          } else {
            resumeLoopRef.current?.();
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(container);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const r = container.getBoundingClientRect();
      const w = Math.max(280, r.width);
      const h = Math.max(240, r.height);
      const scale = getCompactAspectScale(w, h);
      camera.aspect = w / h;
      camera.position.set(5.05 * scale, 3.25 * scale, 7.1 * scale);
      camera.lookAt(0, 0.06, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRenderRef.current?.();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };

    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    setWebglReady(true);
    tick();

    return () => {
      disposed = true;
      observer?.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
    };
  }, [isCompactViewport]);

  const activeInfo = activePart ? BATTERY_PARTS[activePart] : null;

  return (
    <div className="space-y-3">
      <div
        data-testid="ata-blueprint-3d"
        data-blueprint-stage={stage}
        data-blueprint-mode={inspectionMode}
        data-blueprint-part={activePart ?? 'none'}
        data-blueprint-hover={String(pointerActive || activePart !== null)}
        data-webgl-ready={String(webglReady && !webglFallback)}
        className={`relative rounded-2xl overflow-hidden border bg-[#030B14] transition-colors duration-300 aspect-[16/10] sm:aspect-[16/9] select-none ${
          pointerActive || activePart
            ? 'border-[#00D2F8]/55 shadow-[0_24px_65px_rgba(0,210,248,0.16)]'
            : 'border-[#00D2F8]/25 shadow-[0_24px_60px_rgba(0,0,0,0.8)]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ata-blueprint-grid opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              pointerActive || activePart
                ? 'radial-gradient(ellipse at 50% 48%, rgba(0, 210, 248, 0.20) 0%, rgba(212, 175, 55, 0.07) 40%, rgba(3, 11, 20, 0.92) 78%)'
                : 'radial-gradient(ellipse at 50% 48%, rgba(0, 210, 248, 0.14) 0%, rgba(212, 175, 55, 0.05) 38%, rgba(3, 11, 20, 0.92) 78%)',
          }}
        />

        {/* Dedicated Three.js WebGL Viewport Container */}
        {!webglFallback ? (
          <div
            ref={mountRef}
            aria-label="نمای سه‌بعدی تعاملی بخش‌های باتری ۱۲ ولت"
            className="relative z-10 w-full h-full"
          />
        ) : (
          <div className="relative z-10 w-full h-full flex items-center justify-center p-6">
            <svg
              viewBox="0 0 420 260"
              className="w-full max-w-[380px] h-auto"
              role="img"
              aria-label="نمای تعاملی باتری ۱۲ ولت"
            >
              <rect
                x="70"
                y="62"
                width="280"
                height="136"
                rx="8"
                fill={activePart === 'casing' ? '#0f2c44' : '#091826'}
                stroke="#00D2F8"
                strokeWidth={activePart === 'casing' ? '2.8' : '1.8'}
              />
              <rect
                x="64"
                y="48"
                width="292"
                height="18"
                rx="4"
                fill={activePart === 'terminals' ? '#173a58' : '#11283d'}
                stroke="#00D2F8"
                strokeWidth={activePart === 'terminals' ? '2.4' : '1.4'}
              />
              <rect x="96" y="32" width="22" height="16" rx="3" fill="#4de2fa" />
              <rect x="302" y="32" width="22" height="16" rx="3" fill="#D4AF37" />
              {[115, 165, 215, 265, 315].map((xp) => (
                <line
                  key={xp}
                  x1={xp}
                  y1="78"
                  x2={xp}
                  y2="180"
                  stroke={activePart === 'plates' ? '#4DE2FA' : '#00D2F8'}
                  strokeWidth={activePart === 'plates' ? '2.4' : '1.2'}
                  strokeOpacity={activePart === 'plates' ? '0.95' : '0.45'}
                />
              ))}
            </svg>
          </div>
        )}

        {/* Minimal corner registration brackets & subtle highlight lines */}
        <svg
          ref={svgLinesRef}
          viewBox="0 0 640 360"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 w-full h-full"
        >
          <path d="M12 28 V12 H28" fill="none" stroke="#00D2F8" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M628 28 V12 H612" fill="none" stroke="#00D2F8" strokeOpacity="0.55" strokeWidth="1.5" />
          <path d="M12 332 V348 H28" fill="none" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="1.5" />
          <path d="M628 332 V348 H612" fill="none" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="1.5" />

          <path
            d="M40 96 H112 L144 128"
            fill="none"
            stroke="#00D2F8"
            strokeOpacity={activePart === 'plates' ? '0.9' : '0.35'}
            strokeWidth={activePart === 'plates' ? '1.8' : '1.1'}
            data-blueprint-draw="120"
          />
          <circle cx="40" cy="96" r={activePart === 'plates' ? '4.2' : '2.5'} fill="#00D2F8" />

          <path
            d="M600 108 H522 L490 136"
            fill="none"
            stroke="#D4AF37"
            strokeOpacity={activePart === 'terminals' ? '0.92' : '0.35'}
            strokeWidth={activePart === 'terminals' ? '1.8' : '1.1'}
            data-blueprint-draw="120"
          />
          <circle cx="600" cy="108" r={activePart === 'terminals' ? '4.2' : '2.5'} fill="#D4AF37" />
        </svg>

        {/* Minimal View Toggle Dock (No auto-cycle or permanent descriptive overlays) */}
        <div className="absolute bottom-3 right-3 z-30">
          <div
            role="group"
            aria-label="نمای کلی یا لایه‌باز باتری"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#030B14]/92 border border-[#202D3A]"
          >
            <button
              type="button"
              data-testid="blueprint-mode-assembled"
              onClick={() => setInspectionMode('assembled')}
              className={`min-h-[30px] px-2.5 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                inspectionMode === 'assembled'
                  ? 'bg-[#00D2F8] text-[#001325]'
                  : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
              }`}
            >
              <Box className="h-3 w-3" aria-hidden="true" />
              <span>نمای کامل</span>
            </button>
            <button
              type="button"
              data-testid="blueprint-mode-exploded"
              onClick={() => setInspectionMode('exploded')}
              className={`min-h-[30px] px-2.5 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                inspectionMode === 'exploded'
                  ? 'bg-[#00D2F8] text-[#001325]'
                  : 'text-[#C4C6CD] hover:text-[#F2F6F8]'
              }`}
            >
              <Layers className="h-3 w-3" aria-hidden="true" />
              <span>نمای لایه‌باز</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Battery Parts Strip — Short explanation appears ONLY while a part is hovered or selected */}
      <div className="space-y-2">
        <div
          role="group"
          aria-label="انتخاب بخش‌های باتری برای مشاهده توضیح"
          className="grid grid-cols-3 gap-2"
        >
          {(Object.keys(BATTERY_PARTS) as BatteryPartKey[]).map((key) => {
            const item = BATTERY_PARTS[key];
            const isSelected = activePart === key;
            const isPinned = pinnedPart === key;
            return (
              <button
                key={key}
                type="button"
                data-testid={`blueprint-node-${key}`}
                aria-pressed={isPinned}
                onMouseEnter={() => setHoveredPart(key)}
                onMouseLeave={() => setHoveredPart((prev) => (prev === key ? null : prev))}
                onFocus={() => setHoveredPart(key)}
                onBlur={() => setHoveredPart((prev) => (prev === key ? null : prev))}
                onClick={() => setPinnedPart((prev) => (prev === key ? null : key))}
                className={`text-center px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#00D2F8]/15 border-[#00D2F8] text-[#00D2F8]'
                    : 'bg-[#07111D]/85 border-[#202D3A] hover:border-[#00D2F8]/55 text-[#C4C6CD] hover:text-[#F2F6F8]'
                }`}
              >
                {item.titleFa}
              </button>
            );
          })}
        </div>

        <div className="min-h-[52px] flex items-start">
          {activeInfo && (
            <div
              data-testid="blueprint-callout-detail"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07111D] border border-[#00D2F8]/45 text-xs text-[#C4C6CD] flex items-center justify-between gap-2"
            >
              <span>
                <strong className="text-[#00D2F8]">{activeInfo.titleFa}:</strong>{' '}
                {activeInfo.detailFa}
              </span>
              {pinnedPart && (
                <button
                  type="button"
                  onClick={() => setPinnedPart(null)}
                  aria-label="بستن توضیح بخش انتخاب‌شده"
                  className="text-[#8294A6] hover:text-[#F2F6F8] p-1 rounded shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

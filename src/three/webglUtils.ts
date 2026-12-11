import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

let rectAreaInitialized = false;
let cachedWebGLProbe: { available: boolean; isSoftwareGl: boolean } | null = null;

function probeWebGLCapabilities(gl?: THREE.WebGLRenderer): {
  available: boolean;
  isSoftwareGl: boolean;
} {
  if (cachedWebGLProbe !== null) return cachedWebGLProbe;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { available: false, isSoftwareGl: false };
  }

  try {
    if (gl) {
      const ctx = gl.getContext();
      const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
      const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : ctx.RENDERER;
      const rendererStr = String(ctx.getParameter(param) || '');
      cachedWebGLProbe = {
        available: true,
        isSoftwareGl: /SwiftShader|llvmpipe|softpipe|Software|Mesa|Microsoft Basic Render/i.test(
          rendererStr
        ),
      };
      return cachedWebGLProbe;
    }

    const probeCanvas = document.createElement('canvas');
    const ctx = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!ctx) {
      cachedWebGLProbe = { available: false, isSoftwareGl: true };
      return cachedWebGLProbe;
    }
    const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
    const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : ctx.RENDERER;
    const rendererStr = String(ctx.getParameter(param) || '');
    ctx.getExtension('WEBGL_lose_context')?.loseContext();
    cachedWebGLProbe = {
      available: true,
      isSoftwareGl: /SwiftShader|llvmpipe|softpipe|Software|Mesa|Microsoft Basic Render/i.test(
        rendererStr
      ),
    };
    return cachedWebGLProbe;
  } catch {
    cachedWebGLProbe = { available: false, isSoftwareGl: false };
    return cachedWebGLProbe;
  }
}

export function ensureRectAreaLightInit(): void {
  if (!rectAreaInitialized) {
    RectAreaLightUniformsLib.init();
    rectAreaInitialized = true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCompactViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export function detectSoftwareGl(gl?: THREE.WebGLRenderer): boolean {
  return probeWebGLCapabilities(gl).isSoftwareGl;
}

/**
 * Software-WebGL frame pacer using WebGL2 fenceSync + 80ms breathing room
 * so CPU-rendered WebGL never starves DOM scrolling or UI responsiveness.
 */
export function afterDraw(gl: THREE.WebGLRenderer, cb: () => void): () => void {
  let cancelled = false;
  let timerId = 0;

  const ctx = gl.getContext();
  if (typeof WebGL2RenderingContext !== 'undefined' && ctx instanceof WebGL2RenderingContext) {
    const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
    ctx.flush();
    const poll = () => {
      if (cancelled) {
        if (sync) ctx.deleteSync(sync);
        return;
      }
      const state = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
      if (state === ctx.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        if (sync) ctx.deleteSync(sync);
        timerId = window.setTimeout(() => {
          if (!cancelled) cb();
        }, 80);
      }
    };
    timerId = window.setTimeout(poll, 5);
  } else {
    timerId = window.setTimeout(() => {
      if (!cancelled) cb();
    }, 80);
  }

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
  };
}

export interface DeviceGraphicsProfile {
  tier: 'low' | 'balanced' | 'high';
  isMobile: boolean;
  isAndroid: boolean;
  isLowEnd: boolean;
  isSoftwareGl: boolean;
  targetDpr: number;
  antialias: boolean;
  useShadows: boolean;
  useRectAreaLights: boolean;
  textureScale: number;
  maxAnisotropy: number;
  frameIntervalMs: number;
  lowDetailGeometry: boolean;
}

let cachedProfile: DeviceGraphicsProfile | null = null;

export function isWebGLAvailable(): boolean {
  return probeWebGLCapabilities().available;
}

export function getDeviceGraphicsProfile(): DeviceGraphicsProfile {
  if (cachedProfile) return cachedProfile;

  const isSoftwareGl = detectSoftwareGl();
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      tier: 'balanced',
      isMobile: false,
      isAndroid: false,
      isLowEnd: false,
      isSoftwareGl,
      targetDpr: 1.5,
      antialias: true,
      useShadows: false,
      useRectAreaLights: false,
      textureScale: 1.5,
      maxAnisotropy: 4,
      frameIntervalMs: 0,
      lowDetailGeometry: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isMobile =
    isAndroid ||
    /iPhone|iPad|iPod|Mobile/i.test(ua) ||
    window.innerWidth < 768;

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 8;
  const navExtra = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const memoryGb = typeof navExtra.deviceMemory === 'number' ? navExtra.deviceMemory : 8;
  const saveData = Boolean(navExtra.connection?.saveData);
  const slowNet =
    navExtra.connection?.effectiveType === '2g' || navExtra.connection?.effectiveType === 'slow-2g';

  const isLowEnd =
    isSoftwareGl ||
    saveData ||
    slowNet ||
    (isMobile && (cores <= 4 || memoryGb <= 4)) ||
    (!isMobile && (cores <= 2 || memoryGb <= 2));

  const nativeDpr = window.devicePixelRatio || 1;

  if (isLowEnd) {
    cachedProfile = {
      tier: 'low',
      isMobile,
      isAndroid,
      isLowEnd: true,
      isSoftwareGl,
      // Keep >= 1.25 DPR (1.5 on software GL) so UI text stays legible while bounding fill-rate
      targetDpr: isSoftwareGl
        ? Math.min(Math.max(nativeDpr, 1.5), 1.75)
        : Math.min(Math.max(nativeDpr, 1.25), 1.5),
      // Disable MSAA on low-end mobile tile GPUs to halve framebuffer bandwidth; keep on software GL
      antialias: isSoftwareGl || !isMobile,
      useShadows: false,
      useRectAreaLights: false,
      textureScale: 1.5,
      maxAnisotropy: 2,
      // Cap low-end mobile to ~30fps to prevent thermal throttling and keep page scrolling fluid
      frameIntervalMs: isSoftwareGl ? 0 : 33,
      lowDetailGeometry: true,
    };
    return cachedProfile;
  }

  if (isMobile) {
    cachedProfile = {
      tier: 'balanced',
      isMobile: true,
      isAndroid,
      isLowEnd: false,
      isSoftwareGl: false,
      targetDpr: Math.min(Math.max(nativeDpr, 1.5), 1.75),
      antialias: true,
      // Contact shadow plane provides crisp grounding without expensive mobile shadow-map passes
      useShadows: false,
      // Skip expensive LTC RectAreaLight shaders on mobile GPUs
      useRectAreaLights: false,
      textureScale: 1.5,
      maxAnisotropy: 4,
      frameIntervalMs: 0,
      lowDetailGeometry: true,
    };
    return cachedProfile;
  }

  cachedProfile = {
    tier: 'high',
    isMobile: false,
    isAndroid: false,
    isLowEnd: false,
    isSoftwareGl: false,
    targetDpr: Math.min(Math.max(nativeDpr, 1.5), 2.25),
    antialias: true,
    useShadows: true,
    useRectAreaLights: true,
    textureScale: 2,
    maxAnisotropy: 8,
    frameIntervalMs: 0,
    lowDetailGeometry: false,
  };
  return cachedProfile;
}

/**
 * Builds a dedicated product-photography lightbox scene baked into a PMREM cubemap.
 * High-contrast dark negative fill paired with crisp overhead & vertical studio softbox strips
 * creates authentic Apple-style continuous specular reflections along brushed titanium rails
 * and diamond-cut chamfers without looking overly shiny or chrome-like.
 */
function createProductStudioEnvironment(pmremGenerator: THREE.PMREMGenerator): THREE.Texture {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0d11);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    lookTarget: [number, number, number],
    colorHex: number,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookTarget[0], lookTarget[1], lookTarget[2]);
    envScene.add(mesh);
    disposableGeos.push(geo);
    disposableMats.push(mat);
  };

  // Large overhead studio softbox diffuser (warm-neutral architectural white)
  addPanel(14.5, 10.5, [0, 9.6, 2.4], [0, 0, 0], 0xfffaf2, 2.5);

  // Tall vertical right key softbox strip — draws razor-clean continuous highlight along flat titanium rail
  addPanel(3.2, 14, [7.6, 1.0, 5.4], [0, 0, 0], 0xfffefb, 3.45);

  // Tall vertical left cool-silver architectural rim strip — sculpts thin metallic edge separation
  addPanel(2.5, 14, [-8.0, 1.2, 4.6], [0, 0, 0], 0xe6effc, 2.95);

  // Secondary grazing back-left highlight strip for 360-degree visor & frosted back glass sheen
  addPanel(3.4, 10.5, [-6.4, 3.2, -7.2], [0, 0, 0], 0xebf3ff, 2.65);

  // Secondary grazing back-right warm champagne fill card for titanium chamfer & rear optics
  addPanel(4.4, 10, [6.8, 1.8, -6.6], [0, 0, 0], 0xfff4e4, 2.3);

  // Narrow front-upper horizontal catchlight bar for precision glass edge & chamfer glints
  addPanel(10.0, 1.45, [0.3, 5.4, 8.8], [0, 0, 0], 0xffffff, 2.05);

  // Soft neutral lower bounce fill so bottom USB-C hardware & lower bevel retain sculpted definition
  addPanel(14, 12, [0, -8.5, 2.5], [0, 0, 0], 0x5c6068, 0.95);

  const envTexture = pmremGenerator.fromScene(envScene, 0.024).texture;

  for (const g of disposableGeos) g.dispose();
  for (const m of disposableMats) m.dispose();

  return envTexture;
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  profile: DeviceGraphicsProfile;
  pmremGenerator: THREE.PMREMGenerator;
  envTexture: THREE.Texture;
}

export function createStudioRenderer(container: HTMLElement): StudioRendererBundle {
  const profile = getDeviceGraphicsProfile();
  if (profile.useRectAreaLights) {
    ensureRectAreaLightInit();
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: profile.antialias,
    alpha: true,
    powerPreference: profile.isMobile ? 'default' : 'high-performance',
  });

  renderer.setPixelRatio(profile.targetDpr);
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.enabled = profile.useShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = createProductStudioEnvironment(pmremGenerator);

  return {
    renderer,
    isSoftwareGl: profile.isSoftwareGl,
    profile,
    pmremGenerator,
    envTexture,
  };
}

export interface StudioLightRig {
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  fill: THREE.PointLight;
  accent: THREE.PointLight;
  rectKey: THREE.RectAreaLight | null;
  rectEdge: THREE.RectAreaLight | null;
}

export function createStudioLighting(
  scene: THREE.Scene,
  isDark: boolean,
  isSoftwareGl = false
): StudioLightRig {
  const profile = getDeviceGraphicsProfile();
  const allowShadows = !isSoftwareGl && profile.useShadows;
  const allowRectLights = !isSoftwareGl && profile.useRectAreaLights;

  const hemi = new THREE.HemisphereLight(
    isDark ? 0xedf0f6 : 0xffffff,
    isDark ? 0x121316 : 0xdcd9d4,
    isDark ? 0.72 : 0.9
  );
  scene.add(hemi);

  const key = new THREE.DirectionalLight(isDark ? 0xfcfdff : 0xfffcf7, isDark ? 2.15 : 2.3);
  key.position.set(4.2, 5.2, 4.9);
  key.castShadow = allowShadows;
  if (allowShadows) {
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 3;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 18;
    key.shadow.camera.left = -4.5;
    key.shadow.camera.right = 4.5;
    key.shadow.camera.top = 4.5;
    key.shadow.camera.bottom = -4.5;
  }
  scene.add(key);

  const rim = new THREE.DirectionalLight(isDark ? 0xb4d2ff : 0xe4edfb, isDark ? 1.4 : 0.95);
  rim.position.set(-4.6, 3.1, -3.2);
  scene.add(rim);

  const fill = new THREE.PointLight(isDark ? 0xd9e0e8 : 0xf7f5f2, isDark ? 1.18 : 0.98, 16);
  fill.position.set(-3.5, -1.3, 3.6);
  scene.add(fill);

  // Subtle architectural studio bounce fill positioned far enough to avoid pinpoint glare
  const accent = new THREE.PointLight(isDark ? 0x94c4ff : 0xf0f4fa, isDark ? 0.14 : 0.08, 16);
  accent.position.set(0.8, -1.9, 5.2);
  scene.add(accent);

  let rectKey: THREE.RectAreaLight | null = null;
  let rectEdge: THREE.RectAreaLight | null = null;

  if (allowRectLights) {
    rectKey = new THREE.RectAreaLight(
      isDark ? 0xf8fafe : 0xfffdf9,
      isDark ? 2.95 : 3.25,
      2.6,
      5.8
    );
    rectKey.position.set(3.1, 1.8, 3.8);
    rectKey.lookAt(0, 0, 0);
    scene.add(rectKey);

    rectEdge = new THREE.RectAreaLight(
      isDark ? 0xe0eeff : 0xf4f6fa,
      isDark ? 2.2 : 2.2,
      1.5,
      5.2
    );
    rectEdge.position.set(-3.5, 0.9, 2.4);
    rectEdge.lookAt(0, 0, 0);
    scene.add(rectEdge);
  }

  return { hemi, key, rim, fill, accent, rectKey, rectEdge };
}

export function updateStudioLighting(rig: StudioLightRig, isDark: boolean): void {
  rig.hemi.color.setHex(isDark ? 0xedf0f6 : 0xffffff);
  rig.hemi.groundColor.setHex(isDark ? 0x121316 : 0xdcd9d4);
  rig.hemi.intensity = isDark ? 0.72 : 0.9;

  rig.key.color.setHex(isDark ? 0xfcfdff : 0xfffcf7);
  rig.key.intensity = isDark ? 2.15 : 2.3;

  rig.rim.color.setHex(isDark ? 0xb4d2ff : 0xe4edfb);
  rig.rim.intensity = isDark ? 1.4 : 0.95;

  rig.fill.color.setHex(isDark ? 0xd9e0e8 : 0xf7f5f2);
  rig.fill.intensity = isDark ? 1.18 : 0.98;

  rig.accent.color.setHex(isDark ? 0x94c4ff : 0xf0f4fa);
  rig.accent.intensity = isDark ? 0.14 : 0.08;

  if (rig.rectKey) {
    rig.rectKey.color.setHex(isDark ? 0xf8fafe : 0xfffdf9);
    rig.rectKey.intensity = isDark ? 2.95 : 3.25;
  }

  if (rig.rectEdge) {
    rig.rectEdge.color.setHex(isDark ? 0xe0eeff : 0xf4f6fa);
    rig.rectEdge.intensity = isDark ? 2.2 : 2.2;
  }
}

/**
 * Gently glides studio key, rim, fill, and softbox positions in response to
 * damped pointer coordinates and slow ambient breathing phase so metallic titanium
 * edges and glass reflections respond organically to perspective shifts.
 */
export function updateStudioPointerLighting(
  rig: StudioLightRig,
  pointerX: number,
  pointerY: number,
  idlePhase: number,
  isDark: boolean
): void {
  const driftX = Math.sin(idlePhase * 0.48) * 0.38;
  const driftY = Math.cos(idlePhase * 0.37) * 0.24;

  const px = THREE.MathUtils.clamp(pointerX, -1, 1);
  const py = THREE.MathUtils.clamp(pointerY, -1, 1);

  rig.key.position.set(4.2 + px * 1.45 + driftX, 5.2 - py * 0.95 + driftY, 4.9 - Math.abs(px) * 0.35);
  rig.rim.position.set(-4.6 - px * 1.15 - driftX * 0.7, 3.1 + py * 0.75 - driftY * 0.5, -3.2);
  rig.fill.position.set(-3.5 + px * 0.95, -1.3 - py * 0.65, 3.6);

  const hoverBoost = Math.min(1, Math.hypot(px, py)) * 0.14;
  rig.key.intensity = (isDark ? 2.15 : 2.3) + hoverBoost;
  rig.rim.intensity = (isDark ? 1.4 : 0.95) + hoverBoost * 0.85;

  if (rig.rectKey) {
    rig.rectKey.position.set(3.1 + px * 1.1 + driftX * 0.6, 1.8 - py * 0.75 + driftY * 0.5, 3.8);
    rig.rectKey.lookAt(0, 0, 0);
  }

  if (rig.rectEdge) {
    rig.rectEdge.position.set(-3.5 - px * 0.9 - driftX * 0.5, 0.9 + py * 0.55, 2.4);
    rig.rectEdge.lookAt(0, 0, 0);
  }
}

export function prewarmScene(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  isSoftwareGl: boolean
): void {
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        materials.add(mat);
        for (const key of Object.keys(mat)) {
          const val = (mat as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) {
            textures.add(val);
          }
        }
      }
    }
  });

  for (const geo of geometries) geo.dispose();
  for (const tex of textures) tex.dispose();
  for (const mat of materials) mat.dispose();
}

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function normalizeShapeUVs(
  geometry: THREE.BufferGeometry,
  width: number,
  height: number
): THREE.BufferGeometry {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  if (!pos || !uv) return geometry;
  const hw = width / 2;
  const hh = height / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + hw) / width, (y + hh) / height);
  }
  uv.needsUpdate = true;
  return geometry;
}

let cachedBrushedRoughnessCanvas: HTMLCanvasElement | null = null;
let cachedBrushedBumpCanvas: HTMLCanvasElement | null = null;
let cachedGlassReflectionCanvas: HTMLCanvasElement | null = null;
let cachedGlassEdgeSheenCanvas: HTMLCanvasElement | null = null;
let cachedSoftShadowCanvas: HTMLCanvasElement | null = null;

function getBrushedMetalRoughnessCanvas(): HTMLCanvasElement {
  if (cachedBrushedRoughnessCanvas) return cachedBrushedRoughnessCanvas;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const pixels = new Uint32Array(img.data.buffer);
    for (let y = 0; y < size; y++) {
      const fine =
        Math.sin(y * 1.93) * 0.35 +
        Math.cos(y * 4.71) * 0.3 +
        Math.sin(y * 11.3) * 0.2 +
        Math.cos(y * 23.1) * 0.15;
      const shade = Math.round(58 + (fine * 0.5 + 0.5) * 40);
      const abgr = (255 << 24) | (shade << 16) | (shade << 8) | shade;
      pixels.fill(abgr, y * size, (y + 1) * size);
    }
    ctx.putImageData(img, 0, 0);
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.35, 'rgba(0,0,0,0.04)');
    grad.addColorStop(0.68, 'rgba(255,255,255,0.05)');
    grad.addColorStop(1, 'rgba(0,0,0,0.05)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  cachedBrushedRoughnessCanvas = canvas;
  return canvas;
}

/**
 * Generates a fine procedural brushed-titanium micro-grain roughness map (linear data)
 * so metallic smartphone rails & hardware enclosures catch realistic satin directional sheen.
 */
export function createBrushedMetalRoughnessTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(getBrushedMetalRoughnessCanvas());
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 5);
  tex.needsUpdate = true;
  return tex;
}

function getBrushedMetalBumpCanvas(): HTMLCanvasElement {
  if (cachedBrushedBumpCanvas) return cachedBrushedBumpCanvas;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const pixels = new Uint32Array(img.data.buffer);
    for (let y = 0; y < size; y++) {
      const wave =
        Math.sin(y * 2.4) * 0.4 + Math.cos(y * 7.9) * 0.35 + Math.sin(y * 17.3) * 0.25;
      const v = Math.round(128 + wave * 34);
      const abgr = (255 << 24) | (v << 16) | (v << 8) | v;
      pixels.fill(abgr, y * size, (y + 1) * size);
    }
    ctx.putImageData(img, 0, 0);
  }
  cachedBrushedBumpCanvas = canvas;
  return canvas;
}

/**
 * Generates a subtle directional brushed-titanium bump map (linear data) for micro-machined sheen.
 */
export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(getBrushedMetalBumpCanvas());
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.needsUpdate = true;
  return tex;
}

function getGlassReflectionCanvas(): HTMLCanvasElement {
  if (cachedGlassReflectionCanvas) return cachedGlassReflectionCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 1024);

    // Primary crisp diagonal studio softbox reflection
    const primary = ctx.createLinearGradient(0, 40, 512, 820);
    primary.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
    primary.addColorStop(0.24, 'rgba(255, 255, 255, 0.02)');
    primary.addColorStop(0.36, 'rgba(255, 255, 255, 0.24)');
    primary.addColorStop(0.41, 'rgba(255, 255, 255, 0.09)');
    primary.addColorStop(0.50, 'rgba(255, 255, 255, 0.0)');
    primary.addColorStop(0.68, 'rgba(232, 240, 255, 0.08)');
    primary.addColorStop(0.75, 'rgba(255, 255, 255, 0.0)');
    primary.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle upper-edge glass fresnel highlight
    const topSheen = ctx.createLinearGradient(0, 0, 0, 160);
    topSheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
    topSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
    topSheen.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topSheen;
    ctx.fillRect(0, 0, 512, 160);
  }
  cachedGlassReflectionCanvas = canvas;
  return canvas;
}

/**
 * Generates an optical dual-band studio softbox reflection texture for the front phone cover glass.
 * Designed with clean specular falloff and transparent center zones so OLED UI text stays razor-sharp.
 */
export function createGlassReflectionTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(getGlassReflectionCanvas());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getGlassEdgeSheenCanvas(): HTMLCanvasElement {
  if (cachedGlassEdgeSheenCanvas) return cachedGlassEdgeSheenCanvas;
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);

    // Subtle rounded border sheen using radial-like linear gradients strictly on outer 3% perimeter
    const pad = 10;
    const r = 74;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(w - pad - r, pad);
    ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
    ctx.lineTo(w - pad, h - pad - r);
    ctx.quadraticCurveTo(w - pad, h - pad, w - pad - r, h - pad);
    ctx.lineTo(pad + r, h - pad);
    ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();

    const edgeGrad = ctx.createLinearGradient(0, 0, w, h);
    edgeGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.36)');
    edgeGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.14)');
    edgeGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
    edgeGrad.addColorStop(0.85, 'rgba(220, 234, 255, 0.16)');
    edgeGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.24)');

    ctx.strokeStyle = edgeGrad;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }
  cachedGlassEdgeSheenCanvas = canvas;
  return canvas;
}

/**
 * Generates an ultra-crisp 2.5D perimeter glass fresnel edge catchlight texture.
 * Stays 100% transparent over the entire display UI while giving the outer curved
 * glass rim a refined studio highlight.
 */
export function createGlassEdgeSheenTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(getGlassEdgeSheenCanvas());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getSoftShadowCanvas(): HTMLCanvasElement {
  if (cachedSoftShadowCanvas) return cachedSoftShadowCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Wide soft penumbra
    const penumbra = ctx.createRadialGradient(256, 256, 12, 256, 256, 248);
    penumbra.addColorStop(0, 'rgba(10, 12, 16, 0.34)');
    penumbra.addColorStop(0.35, 'rgba(10, 12, 16, 0.16)');
    penumbra.addColorStop(0.68, 'rgba(10, 12, 16, 0.045)');
    penumbra.addColorStop(1, 'rgba(10, 12, 16, 0)');
    ctx.fillStyle = penumbra;
    ctx.fillRect(0, 0, 512, 512);

    // Tighter core contact umbra directly beneath device edge
    ctx.save();
    ctx.translate(256, 256);
    ctx.scale(1.0, 0.55);
    const umbra = ctx.createRadialGradient(0, 0, 6, 0, 0, 145);
    umbra.addColorStop(0, 'rgba(8, 10, 14, 0.38)');
    umbra.addColorStop(0.45, 'rgba(8, 10, 14, 0.14)');
    umbra.addColorStop(1, 'rgba(8, 10, 14, 0)');
    ctx.fillStyle = umbra;
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  cachedSoftShadowCanvas = canvas;
  return canvas;
}

/**
 * Generates a realistic dual-umbra elliptical contact shadow texture (tight core umbra
 * beneath the hardware slab + wide natural studio penumbra falloff).
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(getSoftShadowCanvas());
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pre-generates the static procedural 2D canvases once so 3D phone scenes mount immediately
 * without redundant canvas drawing work.
 */
export function preloadPhoneTextureCanvases(): void {
  if (typeof document === 'undefined') return;
  getBrushedMetalRoughnessCanvas();
  getBrushedMetalBumpCanvas();
  getGlassReflectionCanvas();
  getGlassEdgeSheenCanvas();
  getSoftShadowCanvas();
}

export function createCanvasTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const profile = getDeviceGraphicsProfile();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), profile.maxAnisotropy);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Applies a gentle mipmap LOD bias (-0.35) on MeshBasicMaterial UI displays so
 * tilted 3D screens and floating plaques stay razor-sharp without undersampling shimmer.
 */
export function applyCrispTextShader(material: THREE.MeshBasicMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      'vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
      'vec4 sampledDiffuseColor = texture2D( map, vMapUv, -0.35 );'
    );
  };
  material.customProgramCacheKey = () => 'crisp-ui-text-lod-035';
}

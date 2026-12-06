import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

let rectAreaInitialized = false;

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

export function detectSoftwareGl(gl: THREE.WebGLRenderer): boolean {
  try {
    const ctx = gl.getContext();
    const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const rendererStr = String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa|Microsoft Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function afterDraw(gl: THREE.WebGLRenderer, cb: () => void): void {
  const ctx = gl.getContext();
  if (typeof ctx.finish === 'function') {
    ctx.finish();
  }
  requestAnimationFrame(() => requestAnimationFrame(cb));
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  pmremGenerator: THREE.PMREMGenerator;
  envTexture: THREE.Texture;
}

export function createStudioRenderer(container: HTMLElement): StudioRendererBundle {
  ensureRectAreaLightInit();

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });

  const isSoftwareGl = detectSoftwareGl(renderer);
  const nativeDpr = window.devicePixelRatio || 1;
  // Supersample at least 2x on hardware GPUs (up to 3x on Retina/4K displays) for razor-sharp edges & UI
  const targetDpr = isSoftwareGl ? Math.min(nativeDpr, 1.5) : Math.min(Math.max(nativeDpr, 2), 3);
  renderer.setPixelRatio(targetDpr);
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envTexture = pmremGenerator.fromScene(roomEnv, 0.035).texture;
  roomEnv.dispose();

  return {
    renderer,
    isSoftwareGl,
    pmremGenerator,
    envTexture,
  };
}

export interface StudioLightRig {
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  fill: THREE.PointLight;
  rectKey: THREE.RectAreaLight;
  rectEdge: THREE.RectAreaLight;
}

export function createStudioLighting(scene: THREE.Scene, isDark: boolean): StudioLightRig {
  const hemi = new THREE.HemisphereLight(
    isDark ? 0xe5ede4 : 0xfffdf8,
    isDark ? 0x121511 : 0xd9d2c4,
    isDark ? 0.62 : 0.82
  );
  scene.add(hemi);

  const key = new THREE.DirectionalLight(isDark ? 0xf8fbf7 : 0xfffdf7, isDark ? 1.85 : 2.0);
  key.position.set(3.8, 5.4, 4.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 3;
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 18;
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4.5;
  key.shadow.camera.bottom = -4.5;
  scene.add(key);

  const rim = new THREE.DirectionalLight(isDark ? 0x4ade80 : 0x86efac, isDark ? 1.05 : 0.7);
  rim.position.set(-4.4, 2.6, -3.4);
  scene.add(rim);

  const fill = new THREE.PointLight(isDark ? 0xbecabd : 0xf7f1e5, isDark ? 1.05 : 0.9, 14);
  fill.position.set(-3.4, -1.6, 3.4);
  scene.add(fill);

  // Primary vertical studio softbox for crisp chamfer & glass highlights
  const rectKey = new THREE.RectAreaLight(isDark ? 0xf2f7f2 : 0xffffff, isDark ? 2.6 : 3.0, 2.8, 5.2);
  rectKey.position.set(2.9, 1.9, 3.9);
  rectKey.lookAt(0, 0, 0);
  scene.add(rectKey);

  // Secondary cool-silver left edge softbox for Apple-style titanium rim definition
  const rectEdge = new THREE.RectAreaLight(isDark ? 0xdcfce7 : 0xf4f7f4, isDark ? 1.8 : 2.0, 1.6, 4.6);
  rectEdge.position.set(-3.4, 0.8, 2.2);
  rectEdge.lookAt(0, 0, 0);
  scene.add(rectEdge);

  return { hemi, key, rim, fill, rectKey, rectEdge };
}

export function updateStudioLighting(rig: StudioLightRig, isDark: boolean): void {
  rig.hemi.color.setHex(isDark ? 0xe5ede4 : 0xfffdf8);
  rig.hemi.groundColor.setHex(isDark ? 0x121511 : 0xd9d2c4);
  rig.hemi.intensity = isDark ? 0.62 : 0.82;

  rig.key.color.setHex(isDark ? 0xf8fbf7 : 0xfffdf7);
  rig.key.intensity = isDark ? 1.85 : 2.0;

  rig.rim.color.setHex(isDark ? 0x4ade80 : 0x86efac);
  rig.rim.intensity = isDark ? 1.05 : 0.7;

  rig.fill.color.setHex(isDark ? 0xbecabd : 0xf7f1e5);
  rig.fill.intensity = isDark ? 1.05 : 0.9;

  rig.rectKey.color.setHex(isDark ? 0xf2f7f2 : 0xffffff);
  rig.rectKey.intensity = isDark ? 2.6 : 3.0;

  rig.rectEdge.color.setHex(isDark ? 0xdcfce7 : 0xf4f7f4);
  rig.rectEdge.intensity = isDark ? 1.8 : 2.0;
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = (mat as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) {
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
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

/**
 * Generates a fine procedural brushed-titanium micro-grain roughness map
 * so metallic smartphone rails & hardware enclosures catch realistic directional sheen.
 */
export function createBrushedMetalRoughnessTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#484848';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 58 + Math.floor(((Math.sin(y * 1.7) + Math.cos(y * 4.3)) * 0.5 + 0.5) * 38);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.needsUpdate = true;
  return tex;
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 16, 256, 256, 248);
    grad.addColorStop(0, 'rgba(14, 18, 14, 0.42)');
    grad.addColorStop(0.32, 'rgba(14, 18, 14, 0.22)');
    grad.addColorStop(0.65, 'rgba(14, 18, 14, 0.07)');
    grad.addColorStop(1, 'rgba(14, 18, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCanvasTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Biases mipmap LOD selection slightly sharper (-0.85) on MeshBasicMaterial UI displays
 * so small tilted 3D screens and plaques sample crisp text strokes instead of coarse mip levels.
 */
export function applyCrispTextShader(material: THREE.MeshBasicMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      'vec4 sampledDiffuseColor = texture2D( map, vMapUv );',
      'vec4 sampledDiffuseColor = texture2D( map, vMapUv, -0.85 );'
    );
  };
  material.customProgramCacheKey = () => 'crisp-ui-text-lod-085';
}

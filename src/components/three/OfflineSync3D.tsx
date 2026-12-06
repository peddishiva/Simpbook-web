import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createBrushedMetalRoughnessTexture,
  createCanvasTexture,
  createRoundedRectShape,
  createStudioLighting,
  createStudioRenderer,
  disposeObject3D,
  prefersReducedMotion,
  updateStudioLighting,
  type StudioLightRig,
} from '../../three/webglUtils';
import { buildSimpbookPhone, type SimpbookPhoneParts } from '../../three/phoneModel';
import { paintOfflineScreen } from '../../three/screenTextures';

interface OfflineSyncRecord {
  customer: string;
  amount: string;
  type: string;
  status: string;
}

interface OfflineSync3DProps {
  isOffline: boolean;
  records: OfflineSyncRecord[];
  isDark: boolean;
}

function createCloudSilhouetteShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.46, -0.2);
  s.lineTo(0.46, -0.2);
  s.bezierCurveTo(0.68, -0.2, 0.72, 0.08, 0.52, 0.14);
  s.bezierCurveTo(0.48, 0.42, 0.14, 0.48, -0.02, 0.34);
  s.bezierCurveTo(-0.18, 0.48, -0.48, 0.36, -0.48, 0.14);
  s.bezierCurveTo(-0.7, 0.1, -0.68, -0.2, -0.46, -0.2);
  return s;
}

export function OfflineSync3D({ isOffline, records, isDark }: OfflineSync3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({ isOffline, records, isDark });
  stateRef.current = { isOffline, records, isDark };

  const updateTexRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    updateTexRef.current?.();
  }, [isOffline, records, isDark]);

  useEffect(() => {
    updateThemeRef.current?.(isDark);
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let bundle: ReturnType<typeof createStudioRenderer> | null = null;
    try {
      bundle = createStudioRenderer(container);
    } catch {
      setContextLost(true);
      return;
    }

    const { renderer, isSoftwareGl, pmremGenerator, envTexture } = bundle;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(
      32,
      (container.clientWidth || 500) / (container.clientHeight || 290),
      0.1,
      40
    );
    camera.position.set(0, 0.12, 6.2);

    const lightRig: StudioLightRig = createStudioLighting(scene, stateRef.current.isDark);
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const brushedMap = createBrushedMetalRoughnessTexture();

    // 1. Flagship Smartphone on left-center
    const screenCanvas = document.createElement('canvas');
    paintOfflineScreen(screenCanvas, stateRef.current);
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, stateRef.current.isDark, {
      scale: 0.95,
      includeShadow: true,
    });
    phone.group.position.set(-0.54, 0.04, 0);
    phone.group.rotation.set(0.04, 0.14, 0);
    stageGroup.add(phone.group);

    // 2. Machined Local Encrypted Flash Vault Hardware Module (bottom-left)
    const vaultGroup = new THREE.Group();
    vaultGroup.position.set(-1.66, -0.78, 0.24);
    vaultGroup.rotation.set(0.24, 0.4, -0.04);

    const vaultShape = createRoundedRectShape(0.66, 0.44, 0.08);
    const vaultBodyGeo = new THREE.ExtrudeGeometry(vaultShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 5,
      curveSegments: 24,
    });
    vaultBodyGeo.center();
    const vaultMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x2d342c : 0xd8d3c5,
      metalness: 0.88,
      roughness: 0.26,
      roughnessMap: brushedMap,
      clearcoat: 0.55,
      anisotropy: 0.75,
      envMapIntensity: 1.4,
    });
    const vaultBody = new THREE.Mesh(vaultBodyGeo, vaultMat);
    vaultBody.castShadow = true;
    vaultGroup.add(vaultBody);

    // Recessed smoked glass inspection window on top of local vault
    const winShape = createRoundedRectShape(0.5, 0.28, 0.05);
    const winMat = new THREE.MeshPhysicalMaterial({
      color: 0x101410,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      envMapIntensity: 1.5,
    });
    const winMesh = new THREE.Mesh(new THREE.ShapeGeometry(winShape, 20), winMat);
    winMesh.position.z = 0.099;
    vaultGroup.add(winMesh);

    // Glowing LED status bar inside vault window (Amber when offline-queued, Green when synced)
    const statusLedMat = new THREE.MeshBasicMaterial({
      color: stateRef.current.isOffline ? 0xf59e0b : 0x4ade80,
    });
    const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.008), statusLedMat);
    statusLed.position.set(0, 0.045, 0.103);
    vaultGroup.add(statusLed);

    // Machined metallic heatsink grooves beneath LED
    const finMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.isDark ? 0x485146 : 0x8f8a7e,
      metalness: 0.85,
      roughness: 0.25,
    });
    for (let f = 0; f < 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.006), finMat);
      fin.position.set(0, -0.025 - f * 0.032, 0.102);
      vaultGroup.add(fin);
    }
    stageGroup.add(vaultGroup);

    // 3. Sculpted Frosted-Glass Cloud Sync Node (top-right)
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(1.48, 0.54, -0.06);
    cloudGroup.rotation.set(0.06, -0.22, 0);

    const cloudShape = createCloudSilhouetteShape();
    const cloudOuterGeo = new THREE.ExtrudeGeometry(cloudShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 6,
      curveSegments: 32,
    });
    cloudOuterGeo.center();

    const cloudMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x26382c : 0xe4efe8,
      metalness: 0.2,
      roughness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      iridescence: 0.35,
      envMapIntensity: 1.5,
    });
    const cloudMesh = new THREE.Mesh(cloudOuterGeo, cloudMat);
    cloudMesh.castShadow = true;
    cloudGroup.add(cloudMesh);

    // Machined metallic orbital ring around Cloud Node
    const cloudOrbitMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x4ade80 : 0x198754,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.7,
    });
    const cloudOrbit = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.012, 16, 72), cloudOrbitMat);
    cloudOrbit.rotation.set(Math.PI / 2.35, 0.22, 0);
    cloudGroup.add(cloudOrbit);
    stageGroup.add(cloudGroup);

    // 4. Dual-Layer Optical Fiber Bridge + Encrypted Pill Capsules
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.02, 0.14, 0.16),
      new THREE.Vector3(0.66, 0.9, 0.26),
      new THREE.Vector3(1.28, 0.54, -0.02)
    );
    const innerFiberGeo = new THREE.TubeGeometry(curve, 48, 0.009, 12, false);
    const innerFiberMat = new THREE.MeshBasicMaterial({
      color: stateRef.current.isOffline ? 0xb45309 : 0x22c55e,
      transparent: true,
      opacity: stateRef.current.isOffline ? 0.35 : 0.78,
    });
    stageGroup.add(new THREE.Mesh(innerFiberGeo, innerFiberMat));

    const outerSheathGeo = new THREE.TubeGeometry(curve, 48, 0.022, 16, false);
    const outerSheathMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      clearcoat: 1,
      depthWrite: false,
    });
    stageGroup.add(new THREE.Mesh(outerSheathGeo, outerSheathMat));

    // 3 Sleek Chamfered Capsule Packets (Core + Metallic Collar)
    const packetCoreMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isOffline ? 0xf59e0b : 0x4ade80,
      emissive: stateRef.current.isOffline ? 0xb45309 : 0x146c43,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.2,
      clearcoat: 0.9,
    });
    const packetCollarMat = new THREE.MeshStandardMaterial({
      color: 0xcfd6ce,
      metalness: 0.9,
      roughness: 0.2,
    });
    const packets: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const pGroup = new THREE.Group();
      const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.08, 8, 16), packetCoreMat);
      cap.rotation.z = Math.PI / 2;
      pGroup.add(cap);

      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.007, 10, 24),
        packetCollarMat
      );
      collar.rotation.y = Math.PI / 2;
      pGroup.add(collar);

      packets.push(pGroup);
      stageGroup.add(pGroup);
    }

    const tmpPos = new THREE.Vector3();
    const tmpTangent = new THREE.Vector3();
    const xAxis = new THREE.Vector3(1, 0, 0);

    updateTexRef.current = () => {
      paintOfflineScreen(screenCanvas, stateRef.current);
      screenTex.needsUpdate = true;
      const off = stateRef.current.isOffline;
      innerFiberMat.color.setHex(off ? 0xb45309 : 0x22c55e);
      innerFiberMat.opacity = off ? 0.35 : 0.78;
      statusLedMat.color.setHex(off ? 0xf59e0b : 0x4ade80);
      packetCoreMat.color.setHex(off ? 0xf59e0b : 0x4ade80);
      packetCoreMat.emissive.setHex(off ? 0xb45309 : 0x146c43);
      cloudOrbitMat.color.setHex(off ? 0xb45309 : stateRef.current.isDark ? 0x4ade80 : 0x198754);
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      vaultMat.color.setHex(dark ? 0x2d342c : 0xd8d3c5);
      cloudMat.color.setHex(dark ? 0x26382c : 0xe4efe8);
      finMat.color.setHex(dark ? 0x485146 : 0x8f8a7e);
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateTexRef.current?.();
        }
      });
    }

    let hoverX = 0;
    let hoverY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const canvasEl = renderer.domElement;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const updateSize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      const halfSceneW = 2.22;
      const halfSceneH = 1.62;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov;
      const zForWidth = halfSceneW / (tanHalfFov * aspect);
      camera.position.z = Math.max(5.45, zForHeight, zForWidth) + 0.22;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(container);
    updateSize();

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const reducedMotion = prefersReducedMotion();
    let rafId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (isVisible && !document.hidden) {
        if (!reducedMotion) elapsed += dt;

        stageGroup.rotation.y = THREE.MathUtils.damp(stageGroup.rotation.y, hoverX * 0.14, 5, dt);
        stageGroup.rotation.x = THREE.MathUtils.damp(stageGroup.rotation.x, hoverY * 0.08, 5, dt);

        phone.group.position.y = 0.04 + (reducedMotion ? 0 : Math.sin(elapsed * 1.35) * 0.04);
        cloudGroup.position.y = 0.54 + (reducedMotion ? 0 : Math.cos(elapsed * 1.15) * 0.045);
        cloudOrbit.rotation.z = reducedMotion ? 0 : elapsed * 0.45;
        vaultGroup.rotation.y = 0.4 + (reducedMotion ? 0 : Math.sin(elapsed * 0.75) * 0.06);

        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          if (stateRef.current.isOffline) {
            // Parked neatly in a hover queue directly above the Local Encrypted Vault
            pkt.position.set(
              -1.76 + i * 0.19,
              -0.38 + (reducedMotion ? 0 : Math.sin(elapsed * 2.2 + i * 0.8) * 0.028),
              0.38
            );
            pkt.quaternion.setFromEuler(new THREE.Euler(0.2, 0.4, Math.PI / 2));
          } else {
            const t = reducedMotion ? 0.5 : (elapsed * 0.42 + i * 0.33) % 1;
            curve.getPoint(t, tmpPos);
            curve.getTangent(t, tmpTangent);
            pkt.position.copy(tmpPos);
            pkt.quaternion.setFromUnitVectors(xAxis, tmpTangent);
          }
        }

        renderer.render(scene, camera);
      }

      const scheduleNext = () => {
        if (!disposed) rafId = requestAnimationFrame(animate);
      };
      if (isSoftwareGl && isVisible && !document.hidden) {
        afterDraw(renderer, scheduleNext);
      } else {
        scheduleNext();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      fontReadyCancelled = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObs.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) container.removeChild(canvasEl);
    };
  }, []);

  if (contextLost) return null;

  return (
    <div
      ref={containerRef}
      aria-label="3D visualization of offline local ledger storage and encrypted cloud sync"
      className="h-[280px] w-full sm:h-[320px] select-none"
    />
  );
}

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createCanvasTexture,
  createStudioLighting,
  createStudioRenderer,
  disposeObject3D,
  prefersReducedMotion,
  updateStudioLighting,
  type StudioLightRig,
} from '../../three/webglUtils';
import {
  buildSimpbookPhone,
  createFloatingPlaque,
  type FloatingPlaqueParts,
  type SimpbookPhoneParts,
} from '../../three/phoneModel';
import { paintFinalScreen, paintHeroPlaque } from '../../three/screenTextures';

interface FinalPhone3DProps {
  isDark: boolean;
}

export function FinalPhone3D({ isDark }: FinalPhone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const darkRef = useRef(isDark);
  darkRef.current = isDark;
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);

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
      (container.clientWidth || 380) / (container.clientHeight || 340),
      0.1,
      40
    );
    camera.position.set(0, 0.08, 6.2);

    const lightRig: StudioLightRig = createStudioLighting(scene, true);

    const rig = new THREE.Group();
    scene.add(rig);

    const screenCanvas = document.createElement('canvas');
    paintFinalScreen(screenCanvas, { isDark: darkRef.current });
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, darkRef.current, {
      scale: 0.98,
      includeShadow: false,
    });
    phone.group.rotation.set(0.04, -0.1, 0);
    rig.add(phone.group);

    // Subtle brushed studio rim ring behind closing smartphone
    const haloGeo = new THREE.TorusGeometry(1.58, 0.009, 16, 84);
    const haloMat = new THREE.MeshPhysicalMaterial({
      color: 0x3f4c41,
      metalness: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: 0.45,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 0, -0.58);
    haloMesh.rotation.set(0.28, -0.18, 0);
    rig.add(haloMesh);

    const cloudCanvas = document.createElement('canvas');
    paintHeroPlaque(cloudCanvas, { kind: 'cloud', stage: 'recorded', isDark: true });
    const cloudTex = createCanvasTexture(cloudCanvas, renderer);
    const cloudPlaque: FloatingPlaqueParts = createFloatingPlaque(1.32, 0.533, cloudTex, true, 0.08);
    cloudPlaque.group.position.set(1.15, -0.56, 0.38);
    cloudPlaque.group.rotation.set(-0.03, -0.1, 0);
    rig.add(cloudPlaque.group);

    const payCanvas = document.createElement('canvas');
    paintHeroPlaque(payCanvas, { kind: 'payment', stage: 'recorded', isDark: true });
    const payTex = createCanvasTexture(payCanvas, renderer);
    const payPlaque: FloatingPlaqueParts = createFloatingPlaque(1.32, 0.533, payTex, true, 0.08);
    payPlaque.group.position.set(-1.15, 0.62, 0.34);
    payPlaque.group.rotation.set(0.03, 0.1, 0);
    rig.add(payPlaque.group);

    const repaintAll = () => {
      paintFinalScreen(screenCanvas, { isDark: darkRef.current });
      screenTex.needsUpdate = true;
      paintHeroPlaque(cloudCanvas, { kind: 'cloud', stage: 'recorded', isDark: true });
      cloudTex.needsUpdate = true;
      paintHeroPlaque(payCanvas, { kind: 'payment', stage: 'recorded', isDark: true });
      payTex.needsUpdate = true;
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, true);
      paintFinalScreen(screenCanvas, { isDark: dark });
      screenTex.needsUpdate = true;
      phone.setTheme(dark);
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          repaintAll();
        }
      });
    }

    let hoverX = 0;
    let hoverY = 0;
    let isDragging = false;
    let lastX = 0;
    let dragYaw = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragYaw = THREE.MathUtils.clamp(dragYaw + dx * 0.008, -0.75, 0.75);
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerLeave = () => {
      isDragging = false;
      hoverX = 0;
      hoverY = 0;
    };
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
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
      const halfSceneW = 1.95;
      const halfSceneH = 1.72;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov;
      const zForWidth = halfSceneW / (tanHalfFov * aspect);
      camera.position.z = Math.max(5.65, zForHeight, zForWidth) + 0.25;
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
        if (!isDragging) {
          dragYaw = THREE.MathUtils.damp(dragYaw, 0, 3.2, dt);
        }

        rig.rotation.y = THREE.MathUtils.damp(rig.rotation.y, hoverX * 0.18 + dragYaw, 5, dt);
        rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, hoverY * 0.11, 5, dt);

        phone.group.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.045;
        payPlaque.group.position.y = 0.62 + (reducedMotion ? 0 : Math.sin(elapsed * 1.2 + 1) * 0.04);
        cloudPlaque.group.position.y = -0.56 + (reducedMotion ? 0 : Math.cos(elapsed * 1.1) * 0.04);
        haloMesh.rotation.z = reducedMotion ? 0 : elapsed * 0.06;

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
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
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
      aria-label="3D Simpbook evening summary smartphone composition"
      className="h-[340px] w-full sm:h-[380px] cursor-grab active:cursor-grabbing select-none"
    />
  );
}

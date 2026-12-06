import { useEffect, useRef, useState, type ReactNode } from 'react';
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
import {
  paintHeroPlaque,
  paintHeroScreen,
  type HeroPlaqueKind,
  type HeroVoiceStage,
} from '../../three/screenTextures';

interface HeroPhone3DProps {
  stage: HeroVoiceStage;
  isDark: boolean;
  fallback?: ReactNode;
}

interface PlaqueConfig {
  kind: HeroPlaqueKind;
  width: number;
  height: number;
  basePos: [number, number, number];
  baseRot: [number, number, number];
  phase: number;
}

const PLAQUE_CONFIGS: PlaqueConfig[] = [
  {
    kind: 'payment',
    width: 1.26,
    height: 0.508,
    basePos: [-1.16, 0.96, 0.34],
    baseRot: [0.02, 0.09, -0.01],
    phase: 0.0,
  },
  {
    kind: 'balance',
    width: 1.26,
    height: 0.508,
    basePos: [1.16, 0.74, 0.18],
    baseRot: [0.02, -0.09, 0.01],
    phase: 1.25,
  },
  {
    kind: 'voice',
    width: 1.24,
    height: 0.5,
    basePos: [-1.18, -0.06, 0.14],
    baseRot: [0.01, 0.1, 0.008],
    phase: 2.4,
  },
  {
    kind: 'cloud',
    width: 1.24,
    height: 0.5,
    basePos: [1.15, -0.7, 0.38],
    baseRot: [-0.015, -0.08, -0.01],
    phase: 3.5,
  },
  {
    kind: 'ledger',
    width: 1.24,
    height: 0.5,
    basePos: [-1.14, -1.08, 0.26],
    baseRot: [-0.02, 0.08, 0.008],
    phase: 4.7,
  },
];

export function HeroPhone3D({ stage, isDark, fallback }: HeroPhone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stageRef = useRef<HeroVoiceStage>(stage);
  const isDarkRef = useRef<boolean>(isDark);
  stageRef.current = stage;
  isDarkRef.current = isDark;

  const updateTexturesRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    updateTexturesRef.current?.();
  }, [stage, isDark]);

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
      30,
      (container.clientWidth || 540) / (container.clientHeight || 560),
      0.1,
      40
    );
    camera.position.set(0, 0.04, 8.6);

    const lightRig: StudioLightRig = createStudioLighting(scene, isDarkRef.current);

    // Master stage group for mouse tilt + scroll parallax
    const heroRig = new THREE.Group();
    scene.add(heroRig);

    // Offscreen 2D canvases for crisp dynamic textures
    const screenCanvas = document.createElement('canvas');
    paintHeroScreen(screenCanvas, { stage: stageRef.current, isDark: isDarkRef.current });
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, isDarkRef.current, {
      scale: 1.04,
      includeShadow: true,
    });
    heroRig.add(phone.group);

    // Subtle dual-layer architectural studio rings behind phone for spatial depth
    const ringGeo = new THREE.TorusGeometry(2.06, 0.008, 16, 112);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: isDarkRef.current ? 0x38453b : 0xd0d4cb,
      metalness: 0.78,
      roughness: 0.28,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.36,
    });
    const depthRing = new THREE.Mesh(ringGeo, ringMat);
    depthRing.position.set(0, 0, -0.82);
    depthRing.rotation.set(0.32, -0.18, 0);
    heroRig.add(depthRing);

    const innerRingGeo = new THREE.TorusGeometry(1.74, 0.0045, 12, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x4ade80 : 0x198754,
      metalness: 0.55,
      roughness: 0.3,
      transparent: true,
      opacity: 0.22,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.position.set(0, 0, -0.68);
    innerRing.rotation.set(0.28, -0.15, 0);
    heroRig.add(innerRing);

    // 5 Floating 3D UI Plaques at staggered depths
    const plaqueRecords: Array<{
      cfg: PlaqueConfig;
      canvas: HTMLCanvasElement;
      tex: THREE.CanvasTexture;
      parts: FloatingPlaqueParts;
    }> = PLAQUE_CONFIGS.map((cfg) => {
      const c = document.createElement('canvas');
      paintHeroPlaque(c, {
        kind: cfg.kind,
        stage: stageRef.current,
        isDark: isDarkRef.current,
      });
      const tex = createCanvasTexture(c, renderer);
      const parts = createFloatingPlaque(cfg.width, cfg.height, tex, isDarkRef.current, 0.085);
      parts.group.position.set(...cfg.basePos);
      parts.group.rotation.set(...cfg.baseRot);
      heroRig.add(parts.group);
      return { cfg, canvas: c, tex, parts };
    });

    updateTexturesRef.current = () => {
      paintHeroScreen(screenCanvas, { stage: stageRef.current, isDark: isDarkRef.current });
      screenTex.needsUpdate = true;
      for (const item of plaqueRecords) {
        paintHeroPlaque(item.canvas, {
          kind: item.cfg.kind,
          stage: stageRef.current,
          isDark: isDarkRef.current,
        });
        item.tex.needsUpdate = true;
      }
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      ringMat.color.setHex(dark ? 0x38453b : 0xd0d4cb);
      innerRingMat.color.setHex(dark ? 0x4ade80 : 0x198754);
      for (const item of plaqueRecords) {
        item.parts.setTheme(dark);
      }
    };

    // Repaint all 2D canvas textures once custom Google Fonts finish loading
    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateTexturesRef.current?.();
        }
      });
    }

    // Pointer hover + drag interaction (never locks page wheel scroll)
    let targetRotX = 0.03;
    let targetRotY = -0.07;
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let lastX = 0;
    let dragYawOffset = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragYawOffset = THREE.MathUtils.clamp(dragYawOffset + dx * 0.0085, -0.95, 0.95);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerX = 0;
      pointerY = 0;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    // Scroll parallax
    let scrollFactor = 0;
    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const progress = THREE.MathUtils.clamp(-rect.top / (window.innerHeight || 800), -0.5, 1);
      scrollFactor = progress;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Context loss handling
    const canvasEl = renderer.domElement;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for clean aspect & zero-clipping dynamic camera distance
    const updateSize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;

      // Bounding half-extents of phone + 5 plaques + tilt/float margin
      const halfSceneW = 1.94;
      const halfSceneH = 1.86;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov;
      const zForWidth = halfSceneW / (tanHalfFov * aspect);

      camera.position.z = Math.max(7.25, zForHeight, zForWidth) + 0.25;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(container);
    updateSize();

    // Visibility pause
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
        if (!reducedMotion) {
          elapsed += dt;
        }
        if (!isDragging) {
          dragYawOffset = THREE.MathUtils.damp(dragYawOffset, 0, 3.2, dt);
        }

        targetRotY = -0.07 + pointerX * 0.16 + dragYawOffset + scrollFactor * 0.18;
        targetRotX = 0.03 + pointerY * 0.09 - scrollFactor * 0.08;

        heroRig.rotation.y = THREE.MathUtils.damp(heroRig.rotation.y, targetRotY, 4.8, dt);
        heroRig.rotation.x = THREE.MathUtils.damp(heroRig.rotation.x, targetRotX, 4.8, dt);

        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.25) * 0.048;
        phone.group.position.y = floatY;
        heroRig.position.y = -scrollFactor * 0.14;

        depthRing.rotation.z = reducedMotion ? 0 : elapsed * 0.06;
        innerRing.rotation.z = reducedMotion ? 0 : -elapsed * 0.04;

        // Subtle independent floating motion for the 5 3D plaques
        for (let i = 0; i < plaqueRecords.length; i++) {
          const item = plaqueRecords[i];
          const pFloat = reducedMotion ? 0 : Math.sin(elapsed * 1.15 + item.cfg.phase) * 0.036;
          const pDrift = reducedMotion ? 0 : Math.cos(elapsed * 0.8 + item.cfg.phase) * 0.018;
          item.parts.group.position.y = item.cfg.basePos[1] + pFloat;
          item.parts.group.position.x = item.cfg.basePos[0] + pDrift;
          item.parts.group.rotation.y = item.cfg.baseRot[1] + pointerX * 0.05;
        }

        renderer.render(scene, camera);
      }

      const scheduleNext = () => {
        if (!disposed) {
          rafId = requestAnimationFrame(animate);
        }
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
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObject3D(scene);
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  if (contextLost && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        aria-label="Interactive 3D Simpbook Android smartphone preview"
        className="h-[490px] w-full sm:h-[590px] lg:h-[640px] cursor-grab active:cursor-grabbing select-none"
      />
      <p className="mt-1 text-center text-[11px] font-medium text-[#6E736A] dark:text-[#8B9186]">
        Interactive 3D · Move cursor or drag to inspect phone
      </p>
    </div>
  );
}

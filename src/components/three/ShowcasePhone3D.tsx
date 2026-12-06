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
import { buildSimpbookPhone, type SimpbookPhoneParts } from '../../three/phoneModel';
import {
  paintShowcaseScreen,
  type ShowcaseTextureState,
} from '../../three/screenTextures';

interface ShowcasePhone3DProps {
  screenState: ShowcaseTextureState;
  fallback?: ReactNode;
}

const SCREEN_ANGLES: Record<ShowcaseTextureState['activeScreen'], number> = {
  dashboard: -0.08,
  customers: 0.1,
  khata: -0.12,
  'add-tx': 0.08,
  voice: -0.06,
  history: 0.12,
};

export function ShowcasePhone3D({ screenState, fallback }: ShowcasePhone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef<ShowcaseTextureState>(screenState);
  stateRef.current = screenState;

  const updateTextureRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);
  const triggerTurnRef = useRef<((targetAngle: number) => void) | null>(null);
  const prevScreenRef = useRef(screenState.activeScreen);

  useEffect(() => {
    updateTextureRef.current?.();
    if (prevScreenRef.current !== screenState.activeScreen) {
      prevScreenRef.current = screenState.activeScreen;
      triggerTurnRef.current?.(SCREEN_ANGLES[screenState.activeScreen] ?? 0);
    }
  }, [
    screenState.activeScreen,
    screenState.customerFilter,
    screenState.customerSearch,
    screenState.txType,
    screenState.txAmount,
    screenState.txNote,
    screenState.txSaved,
    screenState.voiceActive,
    screenState.voiceExampleIdx,
    screenState.isDark,
  ]);

  useEffect(() => {
    updateThemeRef.current?.(screenState.isDark);
  }, [screenState.isDark]);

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
      (container.clientWidth || 440) / (container.clientHeight || 520),
      0.1,
      40
    );
    camera.position.set(0, 0.08, 6.6);

    const lightRig: StudioLightRig = createStudioLighting(scene, stateRef.current.isDark);

    const screenCanvas = document.createElement('canvas');
    paintShowcaseScreen(screenCanvas, stateRef.current);
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, stateRef.current.isDark, {
      scale: 1.04,
      includeShadow: true,
    });
    scene.add(phone.group);

    // Precision Machined Studio Turntable Plinth Ring beneath phone
    const turntableGroup = new THREE.Group();
    turntableGroup.position.set(0, -2.02, 0);

    const outerPlinthMat = new THREE.MeshPhysicalMaterial({
      color: stateRef.current.isDark ? 0x353c34 : 0xd1ccc0,
      metalness: 0.85,
      roughness: 0.24,
      clearcoat: 0.5,
      envMapIntensity: 1.3,
    });
    const outerPlinth = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.014, 16, 96),
      outerPlinthMat
    );
    outerPlinth.rotation.x = Math.PI / 2;
    turntableGroup.add(outerPlinth);

    const accentRingMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.isDark ? 0x4ade80 : 0x198754,
      metalness: 0.5,
      roughness: 0.3,
      transparent: true,
      opacity: 0.55,
    });
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.006, 12, 80),
      accentRingMat
    );
    innerRing.rotation.x = Math.PI / 2;
    turntableGroup.add(innerRing);

    // 4 Cardinal precision tick marks on turntable rim
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.008, 0.1), outerPlinthMat);
      tick.position.set(Math.sin(angle) * 1.18, 0.005, Math.cos(angle) * 1.18);
      tick.rotation.y = angle;
      turntableGroup.add(tick);
    }
    scene.add(turntableGroup);

    let spinOffset = 0;
    let userDragYaw = SCREEN_ANGLES[stateRef.current.activeScreen];
    let userDragPitch = 0.03;

    updateTextureRef.current = () => {
      paintShowcaseScreen(screenCanvas, stateRef.current);
      screenTex.needsUpdate = true;
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      outerPlinthMat.color.setHex(dark ? 0x353c34 : 0xd1ccc0);
      accentRingMat.color.setHex(dark ? 0x4ade80 : 0x198754);
    };

    triggerTurnRef.current = (targetAngle: number) => {
      if (!prefersReducedMotion()) {
        spinOffset += Math.PI * 2;
      }
      userDragYaw = targetAngle;
      userDragPitch = 0.03;
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateTextureRef.current?.();
        }
      });
    }

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let hoverX = 0;
    let hoverY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      userDragYaw += dx * 0.011;
      userDragPitch = THREE.MathUtils.clamp(userDragPitch + dy * 0.007, -0.45, 0.45);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoverX = 0;
      hoverY = 0;
    };

    const onDoubleClick = () => {
      userDragYaw = SCREEN_ANGLES[stateRef.current.activeScreen];
      userDragPitch = 0.03;
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('dblclick', onDoubleClick);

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

    const updateSize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      const halfSceneH = 2.08;
      const halfSceneW = 1.32;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov;
      const zForWidth = halfSceneW / (tanHalfFov * aspect);
      camera.position.z = Math.max(5.85, zForHeight, zForWidth) + 0.22;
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
        if (!reducedMotion) {
          elapsed += dt;
        }
        const targetY = userDragYaw + spinOffset + (isDragging ? 0 : hoverX * 0.14);
        const targetX = userDragPitch + (isDragging ? 0 : hoverY * 0.08);

        phone.group.rotation.y = THREE.MathUtils.damp(phone.group.rotation.y, targetY, 5.2, dt);
        phone.group.rotation.x = THREE.MathUtils.damp(phone.group.rotation.x, targetX, 5.2, dt);
        phone.group.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.05;
        turntableGroup.rotation.y = phone.group.rotation.y * 0.35;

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
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('dblclick', onDoubleClick);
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
        aria-label="360-degree interactive 3D Simpbook showcase smartphone"
        className="h-[460px] w-full sm:h-[520px] cursor-grab active:cursor-grabbing select-none"
      />
      <p className="mt-1 text-center text-[11px] font-medium text-[#6E736A] dark:text-[#8B9186]">
        Drag to rotate 360° · Double-click to recenter
      </p>
    </div>
  );
}

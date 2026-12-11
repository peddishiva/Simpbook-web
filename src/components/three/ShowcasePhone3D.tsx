import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createCanvasTexture,
  createStudioLighting,
  createStudioRenderer,
  disposeObject3D,
  isCompactViewport,
  isWebGLAvailable,
  prefersReducedMotion,
  preloadPhoneTextureCanvases,
  prewarmScene,
  updateStudioLighting,
  updateStudioPointerLighting,
  type StudioLightRig,
} from '../../three/webglUtils';
import { buildSimpbookPhone, type SimpbookPhoneParts } from '../../three/phoneModel';
import {
  paintShowcaseScreen,
  type ShowcaseTextureState,
} from '../../three/screenTextures';
import { observeSectionScroll } from '../../utils/scrollRig';
import { Phone3DPlaceholder } from './Phone3DPlaceholder';

interface ShowcasePhone3DProps {
  screenState: ShowcaseTextureState;
  fallback?: ReactNode;
}

const SCREEN_CAMERA_PRESETS: Record<
  ShowcaseTextureState['activeScreen'],
  { yaw: number; pitch: number; zOffset: number }
> = {
  dashboard: { yaw: 0.23, pitch: 0.035, zOffset: 0 },
  customers: { yaw: -0.22, pitch: 0.025, zOffset: -0.1 },
  khata: { yaw: 0.25, pitch: 0.04, zOffset: -0.14 },
  'add-tx': { yaw: -0.2, pitch: -0.015, zOffset: -0.16 },
  voice: { yaw: 0.16, pitch: 0.02, zOffset: -0.2 },
  history: { yaw: -0.24, pitch: 0.035, zOffset: -0.08 },
};

export function ShowcasePhone3D({ screenState, fallback }: ShowcasePhone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(() => !isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const stateRef = useRef<ShowcaseTextureState>(screenState);
  stateRef.current = screenState;

  const updateTextureRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);
  const applyPresetRef = useRef<
    ((screen: ShowcaseTextureState['activeScreen']) => void) | null
  >(null);
  const prevScreenRef = useRef(screenState.activeScreen);

  useEffect(() => {
    updateTextureRef.current?.();
    if (prevScreenRef.current !== screenState.activeScreen) {
      prevScreenRef.current = screenState.activeScreen;
      applyPresetRef.current?.(screenState.activeScreen);
    }
  }, [
    screenState.activeScreen,
    screenState.customerFilter,
    screenState.customerSearch,
    screenState.selectedCustomerId,
    screenState.customers,
    screenState.transactions,
    screenState.totalReceive,
    screenState.todayIn,
    screenState.todayUdhaar,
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

    if (!isWebGLAvailable()) {
      setWebglUnsupported(true);
      return;
    }

    preloadPhoneTextureCanvases();

    let bundle: ReturnType<typeof createStudioRenderer> | null = null;
    try {
      bundle = createStudioRenderer(container);
    } catch {
      setContextLost(true);
      return;
    }

    const { renderer, isSoftwareGl, profile, pmremGenerator, envTexture } = bundle;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(
      30,
      (container.clientWidth || 440) / (container.clientHeight || 520),
      0.1,
      40
    );
    let baseCameraZ = 6.9;
    camera.position.set(0, 0.06, baseCameraZ);

    const lightRig: StudioLightRig = createStudioLighting(
      scene,
      stateRef.current.isDark,
      isSoftwareGl
    );

    const screenCanvas = document.createElement('canvas');
    paintShowcaseScreen(screenCanvas, stateRef.current);
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    // Clean studio presentation without decorative turntable rings — grounded by detached contact shadow
    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, stateRef.current.isDark, {
      scale: 1.08,
      includeShadow: true,
      detachShadow: true,
    });
    scene.add(phone.group);

    if (phone.shadowMesh) {
      phone.shadowMesh.position.set(0, -2.02, 0);
      scene.add(phone.shadowMesh);
    }

    // Separate preset angle from manual 360-degree drag offset so transitions & drag never conflict
    const initialPreset = SCREEN_CAMERA_PRESETS[stateRef.current.activeScreen];
    let targetPresetYaw = initialPreset.yaw;
    let targetPresetPitch = initialPreset.pitch;
    let targetPresetZOffset = initialPreset.zOffset;
    let smoothPresetYaw = initialPreset.yaw;
    let smoothPresetPitch = initialPreset.pitch;
    let smoothPresetZOffset = initialPreset.zOffset;

    let dragOffsetYaw = 0;
    let dragOffsetPitch = 0;
    let relaxDragToPreset = false;
    let transitionSweep = 0;

    phone.group.rotation.set(initialPreset.pitch, initialPreset.yaw, 0);

    let renderSingleFrame: ((force?: boolean) => void) | null = null;

    updateTextureRef.current = () => {
      paintShowcaseScreen(screenCanvas, stateRef.current);
      screenTex.needsUpdate = true;
      renderSingleFrame?.(true);
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      renderSingleFrame?.(true);
    };

    // Dignified Apple-grade poise transition & optical sheen sweep across all 6 screens
    applyPresetRef.current = (screen) => {
      const preset = SCREEN_CAMERA_PRESETS[screen] ?? SCREEN_CAMERA_PRESETS.dashboard;
      const dir = preset.yaw >= targetPresetYaw ? 1 : -1;
      targetPresetYaw = preset.yaw;
      targetPresetPitch = preset.pitch;
      targetPresetZOffset = preset.zOffset;
      if (!isDragging) {
        relaxDragToPreset = true;
      }
      if (!prefersReducedMotion()) {
        transitionSweep = dir * 0.22;
      }
      renderSingleFrame?.();
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateTextureRef.current?.();
        }
      });
    }

    // Scroll-driven subtle vertical poise glide as visitor scrolls through Product Showcase
    let scrollProgress = 0.5;
    const sectionEl = container.closest('section') ?? container;
    const stopScrollObserver = observeSectionScroll(sectionEl, (p) => {
      scrollProgress = p;
    });

    // Pointer state lives purely in closures (zero React re-renders on pointer move)
    let isDragging = false;
    let smoothDragging = 0;
    let lastX = 0;
    let lastY = 0;

    let targetHoverX = 0;
    let targetHoverY = 0;
    let smoothHoverX = 0;
    let smoothHoverY = 0;
    let isHovering = false;
    let smoothHover = 0;

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        isHovering = true;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      relaxDragToPreset = false;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (e.pointerType !== 'touch' && rect.width > 0 && rect.height > 0) {
        isHovering = true;
        targetHoverX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        targetHoverY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      }

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      // Never hijack vertical page scroll on touch devices
      if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.35) {
        return;
      }

      dragOffsetYaw += dx * 0.011;
      dragOffsetPitch = THREE.MathUtils.clamp(dragOffsetPitch + dy * 0.007, -0.45, 0.45);
      renderSingleFrame?.();
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      isHovering = false;
      targetHoverX = 0;
      targetHoverY = 0;
    };

    const onDoubleClick = () => {
      relaxDragToPreset = true;
      if (prefersReducedMotion()) {
        dragOffsetYaw = 0;
        dragOffsetPitch = 0;
      }
      renderSingleFrame?.();
    };

    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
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

      const narrow = w < 480;
      phone.group.scale.setScalar(narrow ? 1.02 : 1.08);
      if (phone.shadowMesh) {
        phone.shadowMesh.position.y = narrow ? -1.92 : -2.02;
      }

      const halfSceneH = 2.18;
      const halfSceneW = 1.4;
      const frontZ = 0.34;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov + frontZ;
      const zForWidth = halfSceneW / (tanHalfFov * aspect) + frontZ;
      baseCameraZ = Math.max(6.2, zForHeight, zForWidth) + 0.18;
      camera.position.z = baseCameraZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderSingleFrame?.();
    };
    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(container);
    updateSize();

    prewarmScene(renderer, scene, camera, isSoftwareGl);

    let isVisible = true;
    let reducedMotion = prefersReducedMotion();
    const compact = isCompactViewport();
    let rafId = 0;
    let cancelAfterDraw: (() => void) | null = null;
    let disposed = false;
    let prevTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;
    let voiceHaloVal = 0;

    // Pre-allocated lookAt target for zero per-frame allocations
    const lookTarget = new THREE.Vector3(0, 0, 0);

    const renderFrame = (dt: number) => {
      if (!reducedMotion) {
        elapsed += dt;
      }

      // Smoothly relax drag offset back to active preset on screen switch or double-click
      if (relaxDragToPreset && !isDragging) {
        dragOffsetYaw = THREE.MathUtils.damp(dragOffsetYaw, 0, 4.6, dt);
        dragOffsetPitch = THREE.MathUtils.damp(dragOffsetPitch, 0, 4.6, dt);
        if (Math.abs(dragOffsetYaw) < 0.002 && Math.abs(dragOffsetPitch) < 0.002) {
          dragOffsetYaw = 0;
          dragOffsetPitch = 0;
          relaxDragToPreset = false;
        }
      }

      transitionSweep = THREE.MathUtils.damp(transitionSweep, 0, 4.2, dt);
      smoothDragging = THREE.MathUtils.damp(smoothDragging, isDragging ? 1 : 0, 7.0, dt);

      const pointerDamp = isHovering ? 4.4 : 3.2;
      smoothHoverX = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothHoverX, isDragging ? 0 : targetHoverX, pointerDamp, dt);
      smoothHoverY = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothHoverY, isDragging ? 0 : targetHoverY, pointerDamp, dt);
      smoothHover = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothHover, isHovering && !isDragging ? 1 : 0, 3.6, dt);

      smoothPresetYaw = reducedMotion
        ? targetPresetYaw
        : THREE.MathUtils.damp(smoothPresetYaw, targetPresetYaw, 4.4, dt);
      smoothPresetPitch = reducedMotion
        ? targetPresetPitch
        : THREE.MathUtils.damp(smoothPresetPitch, targetPresetPitch, 4.4, dt);
      smoothPresetZOffset = reducedMotion
        ? targetPresetZOffset
        : THREE.MathUtils.damp(smoothPresetZOffset, targetPresetZOffset, 4.2, dt);

      const motionScale = compact ? 0.55 : 1;
      const hoverScale = compact ? 0.45 : 1;
      const dragQuiet = 1 - smoothDragging;

      // Subtle organic idle motion that gracefully quiets down during active manual inspection
      const idleFloatY = reducedMotion
        ? 0
        : Math.sin(elapsed * 0.86) * 0.038 * motionScale * dragQuiet;
      const idleYaw = reducedMotion
        ? 0
        : Math.sin(elapsed * 0.4) * 0.044 * motionScale * dragQuiet;
      const idlePitch = reducedMotion
        ? 0
        : Math.cos(elapsed * 0.49) * 0.015 * motionScale * dragQuiet;
      const idleRoll = reducedMotion
        ? 0
        : Math.sin(elapsed * 0.32) * 0.01 * motionScale * dragQuiet;

      const scrollShift = reducedMotion ? 0 : (scrollProgress - 0.5) * 0.14 * dragQuiet;
      const transitionLift = reducedMotion ? 0 : Math.abs(transitionSweep) * 0.18;

      const targetY =
        smoothPresetYaw +
        dragOffsetYaw +
        idleYaw +
        (reducedMotion ? 0 : transitionSweep * 0.55) +
        scrollShift +
        smoothHoverX * 0.2 * hoverScale;
      const targetX =
        smoothPresetPitch +
        dragOffsetPitch +
        idlePitch +
        smoothHoverY * 0.12 * hoverScale;
      const targetZ = idleRoll - smoothHoverX * 0.026 * hoverScale;

      phone.group.rotation.y = reducedMotion
        ? targetY
        : THREE.MathUtils.damp(phone.group.rotation.y, targetY, 5.4, dt);
      phone.group.rotation.x = reducedMotion
        ? targetX
        : THREE.MathUtils.damp(phone.group.rotation.x, targetX, 5.4, dt);
      phone.group.rotation.z = reducedMotion
        ? targetZ
        : THREE.MathUtils.damp(phone.group.rotation.z, targetZ, 5.0, dt);

      phone.group.position.y = idleFloatY + transitionLift;
      phone.group.position.z = reducedMotion
        ? 0
        : THREE.MathUtils.damp(phone.group.position.z, smoothHover * 0.13 * hoverScale, 4.0, dt);

      // Subtle camera perspective parallax & smooth per-screen depth poise
      const targetCamX = smoothHoverX * 0.18 * hoverScale;
      const targetCamY =
        0.06 -
        smoothHoverY * 0.1 * hoverScale +
        (reducedMotion ? 0 : (scrollProgress - 0.5) * 0.12);
      const targetCamZ =
        baseCameraZ + smoothPresetZOffset - smoothHover * 0.12 * hoverScale;

      camera.position.x = reducedMotion
        ? 0
        : THREE.MathUtils.damp(camera.position.x, targetCamX, 4.2, dt);
      camera.position.y = reducedMotion
        ? 0.06
        : THREE.MathUtils.damp(camera.position.y, targetCamY, 4.4, dt);
      camera.position.z = reducedMotion
        ? baseCameraZ + targetPresetZOffset
        : THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.4, dt);

      lookTarget.set(
        smoothHoverX * 0.035 * hoverScale,
        -smoothHoverY * 0.022 * hoverScale,
        0
      );
      camera.lookAt(lookTarget);

      // Pointer-responsive studio lighting, optical glass reflection sweep, and grounded contact shadow
      updateStudioPointerLighting(
        lightRig,
        smoothHoverX * hoverScale,
        smoothHoverY * hoverScale,
        reducedMotion ? 0 : elapsed,
        stateRef.current.isDark
      );
      phone.setGlassGlint(
        phone.group.rotation.y + smoothHoverX * 0.3 * hoverScale + Math.sin(elapsed * 0.45) * 0.05,
        phone.group.rotation.x + smoothHoverY * 0.25 * hoverScale,
        transitionSweep
      );
      phone.setContactShadow(
        phone.group.position.y,
        phone.group.rotation.y,
        phone.group.rotation.x,
        stateRef.current.isDark
      );

      const targetHalo =
        stateRef.current.activeScreen === 'voice' && stateRef.current.voiceActive
          ? 0.58
          : stateRef.current.txSaved
            ? 0.4
            : 0;
      voiceHaloVal = THREE.MathUtils.damp(voiceHaloVal, targetHalo, 5.5, dt);
      phone.setVoiceHalo(voiceHaloVal);

      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      cancelAfterDraw?.();
      cancelAfterDraw = null;
    };

    renderSingleFrame = (force = false) => {
      if (disposed || document.hidden) return;
      if (force || reducedMotion || !isVisible) {
        renderFrame(0.004);
      }
    };

    const animate = (now: number) => {
      rafId = 0;
      if (disposed || !isVisible || document.hidden || reducedMotion) return;

      if (profile.frameIntervalMs > 0 && now - lastRenderTime < profile.frameIntervalMs) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastRenderTime = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      renderFrame(dt);

      const scheduleNext = () => {
        cancelAfterDraw = null;
        if (!disposed && isVisible && !document.hidden && !reducedMotion) {
          rafId = requestAnimationFrame(animate);
        }
      };

      if (isSoftwareGl) {
        cancelAfterDraw = afterDraw(renderer, scheduleNext);
      } else {
        scheduleNext();
      }
    };

    const startLoop = () => {
      if (disposed || !isVisible || document.hidden) return;
      if (reducedMotion) {
        renderFrame(0.016);
        return;
      }
      if (!rafId && !cancelAfterDraw) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        isVisible = nextVisible;
        if (nextVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = (ev: MediaQueryListEvent) => {
      reducedMotion = ev.matches;
      if (reducedMotion) {
        stopLoop();
        renderFrame(0.016);
      } else {
        startLoop();
      }
    };
    motionQuery?.addEventListener?.('change', onMotionChange);

    renderFrame(0.016);
    setIsReady(true);
    startLoop();

    return () => {
      disposed = true;
      fontReadyCancelled = true;
      stopLoop();
      stopScrollObserver();
      io.disconnect();
      resizeObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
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

  if ((webglUnsupported || contextLost) && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="relative w-full">
      <div className="relative h-[440px] w-full sm:h-[540px] lg:h-[560px]">
        <Phone3DPlaceholder visible={!isReady} compact />
        <div
          ref={containerRef}
          aria-label="360-degree interactive 3D Simpbook showcase smartphone"
          className={`relative h-full w-full overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y transition-opacity duration-200 ease-out ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
      <p className="mt-1 text-center text-[11px] font-medium text-[#6E6E73] dark:text-[#86868B]">
        Drag to inspect 360° · Double-click to recenter
      </p>
    </div>
  );
}

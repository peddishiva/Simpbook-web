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
import { paintHeroScreen, type HeroVoiceStage } from '../../three/screenTextures';
import { observeSectionScroll } from '../../utils/scrollRig';
import { Phone3DPlaceholder } from './Phone3DPlaceholder';

interface HeroPhone3DProps {
  stage: HeroVoiceStage;
  isDark: boolean;
  fallback?: ReactNode;
}

const REST_YAW = 0.21;
const REST_PITCH = 0.04;
const REST_ROLL = -0.01;

export function HeroPhone3D({ stage, isDark, fallback }: HeroPhone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(() => !isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const stageRef = useRef<HeroVoiceStage>(stage);
  const isDarkRef = useRef<boolean>(isDark);
  stageRef.current = stage;
  isDarkRef.current = isDark;

  const updateTextureRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    updateTextureRef.current?.();
  }, [stage, isDark]);

  useEffect(() => {
    updateThemeRef.current?.(isDark);
  }, [isDark]);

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
      28,
      (container.clientWidth || 560) / (container.clientHeight || 580),
      0.1,
      40
    );
    let baseCameraZ = 7.45;
    camera.position.set(0, 0.04, baseCameraZ);

    const lightRig: StudioLightRig = createStudioLighting(scene, isDarkRef.current, isSoftwareGl);

    // Pure flagship product rig — unobstructed smartphone hardware only
    const heroRig = new THREE.Group();
    heroRig.rotation.set(REST_PITCH, REST_YAW, REST_ROLL);
    scene.add(heroRig);

    const screenCanvas = document.createElement('canvas');
    paintHeroScreen(screenCanvas, { stage: stageRef.current, isDark: isDarkRef.current });
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, isDarkRef.current, {
      scale: 1.12,
      includeShadow: true,
      detachShadow: true,
    });
    heroRig.add(phone.group);

    if (phone.shadowMesh) {
      phone.shadowMesh.position.set(0, -2.08, 0);
      scene.add(phone.shadowMesh);
    }

    let renderSingleFrame: ((force?: boolean) => void) | null = null;

    updateTextureRef.current = () => {
      paintHeroScreen(screenCanvas, { stage: stageRef.current, isDark: isDarkRef.current });
      screenTex.needsUpdate = true;
      renderSingleFrame?.(true);
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      renderSingleFrame?.(true);
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateTextureRef.current?.();
        }
      });
    }

    // Subtle scroll-driven editorial rotation as user scrolls past the hero
    let scrollProgress = 0;
    const heroSectionEl = container.closest('section') ?? container;
    const stopScrollObserver = observeSectionScroll(
      heroSectionEl,
      (p) => {
        scrollProgress = p;
      },
      { start: 'top top', end: 'bottom top' }
    );

    // Pointer state lives purely in closures (zero React re-renders on pointer move)
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let isHovering = false;
    let smoothHover = 0;

    let isDragging = false;
    let lastX = 0;
    let dragYawOffset = 0;

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        isHovering = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      if (e.pointerType !== 'touch') {
        isHovering = true;
        targetPointerX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        targetPointerY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      }

      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        if (e.pointerType !== 'touch' || Math.abs(dx) > 1.5) {
          dragYawOffset = THREE.MathUtils.clamp(dragYawOffset + dx * 0.008, -0.95, 0.95);
          renderSingleFrame?.();
        }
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
      isHovering = false;
      targetPointerX = 0;
      targetPointerY = 0;
    };

    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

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
      const phoneScale = narrow ? 1.04 : 1.14;
      phone.group.scale.setScalar(phoneScale);
      if (phone.shadowMesh) {
        phone.shadowMesh.position.y = narrow ? -1.94 : -2.08;
      }

      const halfSceneW = narrow ? 1.24 : 1.44;
      const halfSceneH = narrow ? 2.18 : 2.34;
      const frontZ = 0.34;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const zForHeight = halfSceneH / tanHalfFov + frontZ;
      const zForWidth = halfSceneW / (tanHalfFov * aspect) + frontZ;

      baseCameraZ = Math.max(6.55, zForHeight, zForWidth) + 0.18;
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
    let smoothScroll = 0;
    let voiceHaloVal = 0;

    // Pre-allocated lookAt vector to keep render loop 100% allocation-free
    const lookTarget = new THREE.Vector3(0, 0, 0);

    const renderFrame = (dt: number) => {
      if (!reducedMotion) {
        elapsed += dt;
      }

      if (!isDragging) {
        dragYawOffset = THREE.MathUtils.damp(dragYawOffset, 0, 2.8, dt);
      }

      const pointerDamp = isHovering ? 4.4 : 3.2;
      smoothPointerX = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothPointerX, targetPointerX, pointerDamp, dt);
      smoothPointerY = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothPointerY, targetPointerY, pointerDamp, dt);
      smoothHover = reducedMotion
        ? 0
        : THREE.MathUtils.damp(smoothHover, isHovering ? 1 : 0, 3.6, dt);

      smoothScroll = THREE.MathUtils.damp(smoothScroll, scrollProgress, 5.2, dt);

      const motionScale = compact ? 0.55 : 1;
      const hoverScale = compact ? 0.45 : 1;

      // Subtle layered organic idle motion — slow, dignified, almost imperceptible
      const idleFloatY = reducedMotion ? 0 : Math.sin(elapsed * 0.82) * 0.044 * motionScale;
      const idleYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.36) * 0.052 * motionScale;
      const idlePitch = reducedMotion ? 0 : Math.cos(elapsed * 0.47) * 0.017 * motionScale;
      const idleRoll = reducedMotion ? 0 : Math.sin(elapsed * 0.29) * 0.012 * motionScale;

      // Cursor-responsive physical tilt (smoothly returning to resting pose on pointer leave)
      const hoverYaw = smoothPointerX * 0.25 * hoverScale;
      const hoverPitch = smoothPointerY * 0.14 * hoverScale;
      const hoverRoll = -smoothPointerX * 0.032 * hoverScale;

      const targetRotY =
        REST_YAW +
        idleYaw +
        hoverYaw +
        dragYawOffset +
        (reducedMotion ? 0 : smoothScroll * 0.22);
      const targetRotX =
        REST_PITCH +
        idlePitch +
        hoverPitch -
        (reducedMotion ? 0 : smoothScroll * 0.065);
      const targetRotZ = REST_ROLL + idleRoll + hoverRoll;

      heroRig.rotation.y = reducedMotion
        ? targetRotY
        : THREE.MathUtils.damp(heroRig.rotation.y, targetRotY, 4.4, dt);
      heroRig.rotation.x = reducedMotion
        ? targetRotX
        : THREE.MathUtils.damp(heroRig.rotation.x, targetRotX, 4.4, dt);
      heroRig.rotation.z = reducedMotion
        ? targetRotZ
        : THREE.MathUtils.damp(heroRig.rotation.z, targetRotZ, 4.4, dt);

      // Gentle floating lift + subtle hover depth presence
      phone.group.position.y = idleFloatY;
      phone.group.position.z = reducedMotion
        ? 0
        : THREE.MathUtils.damp(phone.group.position.z, smoothHover * 0.15 * hoverScale, 4.0, dt);

      // Subtle camera perspective parallax + slight depth closure on hover
      const targetCamX = smoothPointerX * 0.22 * hoverScale;
      const targetCamY =
        0.04 -
        smoothPointerY * 0.12 * hoverScale +
        (reducedMotion ? 0 : smoothScroll * 0.14);
      const targetCamZ =
        baseCameraZ -
        smoothHover * 0.14 * hoverScale -
        (reducedMotion ? 0 : smoothScroll * 0.18);

      camera.position.x = reducedMotion
        ? 0
        : THREE.MathUtils.damp(camera.position.x, targetCamX, 4.2, dt);
      camera.position.y = reducedMotion
        ? 0.04
        : THREE.MathUtils.damp(camera.position.y, targetCamY, 4.4, dt);
      camera.position.z = reducedMotion
        ? baseCameraZ
        : THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.2, dt);

      lookTarget.set(
        smoothPointerX * 0.045 * hoverScale,
        (reducedMotion ? 0 : -smoothScroll * 0.04) - smoothPointerY * 0.025 * hoverScale,
        0
      );
      camera.lookAt(lookTarget);

      // Dynamic studio lighting, cover glass reflection, and grounded breathing contact shadow
      updateStudioPointerLighting(
        lightRig,
        smoothPointerX * hoverScale,
        smoothPointerY * hoverScale,
        reducedMotion ? 0 : elapsed,
        isDarkRef.current
      );
      phone.setGlassGlint(
        heroRig.rotation.y + smoothPointerX * 0.34 * hoverScale + Math.sin(elapsed * 0.42) * 0.06,
        heroRig.rotation.x + smoothPointerY * 0.28 * hoverScale
      );
      phone.setContactShadow(
        idleFloatY,
        heroRig.rotation.y,
        heroRig.rotation.x,
        isDarkRef.current
      );

      const curStage = stageRef.current;
      const targetHalo =
        curStage === 'listening'
          ? 0.32 + Math.sin(elapsed * 3.6) * 0.1
          : curStage === 'confirming'
            ? 0.38
            : 0.08;
      voiceHaloVal = THREE.MathUtils.damp(voiceHaloVal, reducedMotion ? 0.08 : targetHalo, 5.2, dt);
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
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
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
    <div className="relative h-[400px] w-full sm:h-[520px] lg:h-[560px]">
      <Phone3DPlaceholder visible={!isReady} />
      <div
        ref={containerRef}
        aria-label="Interactive 3D Simpbook Android smartphone preview"
        className={`relative h-full w-full overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y transition-opacity duration-200 ease-out ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

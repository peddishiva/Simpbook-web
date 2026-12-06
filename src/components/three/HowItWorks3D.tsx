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
import {
  paintHowItWorksPlaque,
  paintHowItWorksScreen,
} from '../../three/screenTextures';

interface HowItWorks3DProps {
  activeStep: number;
  isDark: boolean;
}

export function HowItWorks3D({ activeStep, isDark }: HowItWorks3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stepRef = useRef(activeStep);
  const darkRef = useRef(isDark);
  stepRef.current = activeStep;
  darkRef.current = isDark;

  const updateStepRef = useRef<(() => void) | null>(null);
  const updateThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    updateStepRef.current?.();
  }, [activeStep, isDark]);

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
      (container.clientWidth || 720) / (container.clientHeight || 360),
      0.1,
      40
    );
    camera.position.set(0, 0.08, 6.4);

    const lightRig: StudioLightRig = createStudioLighting(scene, darkRef.current);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const screenCanvas = document.createElement('canvas');
    paintHowItWorksScreen(screenCanvas, {
      stepIndex: stepRef.current,
      isDark: darkRef.current,
    });
    const screenTex = createCanvasTexture(screenCanvas, renderer);

    const phone: SimpbookPhoneParts = buildSimpbookPhone(screenTex, darkRef.current, {
      scale: 1.02,
      includeShadow: true,
    });
    stageGroup.add(phone.group);

    // Step-synced 2x HiDPI glass/metal floating cards on left & right of phone
    const leftCanvas = document.createElement('canvas');
    paintHowItWorksPlaque(leftCanvas, {
      stepIndex: stepRef.current,
      side: 'left',
      isDark: darkRef.current,
    });
    const leftTex = createCanvasTexture(leftCanvas, renderer);
    const leftPlaque: FloatingPlaqueParts = createFloatingPlaque(
      1.38,
      0.557,
      leftTex,
      darkRef.current,
      0.08
    );
    leftPlaque.group.position.set(-1.36, 0.34, 0.26);
    leftPlaque.group.rotation.set(0.03, 0.11, 0);
    stageGroup.add(leftPlaque.group);

    const rightCanvas = document.createElement('canvas');
    paintHowItWorksPlaque(rightCanvas, {
      stepIndex: stepRef.current,
      side: 'right',
      isDark: darkRef.current,
    });
    const rightTex = createCanvasTexture(rightCanvas, renderer);
    const rightPlaque: FloatingPlaqueParts = createFloatingPlaque(
      1.38,
      0.557,
      rightTex,
      darkRef.current,
      0.08
    );
    rightPlaque.group.position.set(1.36, -0.22, 0.34);
    rightPlaque.group.rotation.set(-0.03, -0.11, 0);
    stageGroup.add(rightPlaque.group);

    // Dual machined metallic + emerald acoustic halo rings behind the phone
    const outerHaloMat = new THREE.MeshPhysicalMaterial({
      color: darkRef.current ? 0x3a473b : 0xcbd2c8,
      metalness: 0.8,
      roughness: 0.28,
      transparent: true,
      opacity: 0.45,
    });
    const outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.008, 16, 84),
      outerHaloMat
    );
    outerHalo.position.set(0, 0, -0.45);
    stageGroup.add(outerHalo);

    const pulseMat = new THREE.MeshPhysicalMaterial({
      color: darkRef.current ? 0x4ade80 : 0x198754,
      metalness: 0.55,
      roughness: 0.25,
      transparent: true,
      opacity: 0.4,
    });
    const pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.011, 16, 84),
      pulseMat
    );
    pulseRing.position.set(0, 0, -0.35);
    stageGroup.add(pulseRing);

    updateStepRef.current = () => {
      paintHowItWorksScreen(screenCanvas, {
        stepIndex: stepRef.current,
        isDark: darkRef.current,
      });
      screenTex.needsUpdate = true;

      paintHowItWorksPlaque(leftCanvas, {
        stepIndex: stepRef.current,
        side: 'left',
        isDark: darkRef.current,
      });
      leftTex.needsUpdate = true;

      paintHowItWorksPlaque(rightCanvas, {
        stepIndex: stepRef.current,
        side: 'right',
        isDark: darkRef.current,
      });
      rightTex.needsUpdate = true;
    };

    updateThemeRef.current = (dark: boolean) => {
      updateStudioLighting(lightRig, dark);
      phone.setTheme(dark);
      leftPlaque.setTheme(dark);
      rightPlaque.setTheme(dark);
      outerHaloMat.color.setHex(dark ? 0x3a473b : 0xcbd2c8);
      pulseMat.color.setHex(dark ? 0x4ade80 : 0x198754);
    };

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          updateStepRef.current?.();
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
      const halfSceneW = 2.28;
      const halfSceneH = 1.76;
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

        const stepYaw = (stepRef.current - 1) * 0.12;
        const targetYaw = stepYaw + hoverX * 0.13 + dragYaw;
        const targetPitch = hoverY * 0.08;

        phone.group.rotation.y = THREE.MathUtils.damp(phone.group.rotation.y, targetYaw, 5, dt);
        phone.group.rotation.x = THREE.MathUtils.damp(phone.group.rotation.x, targetPitch, 5, dt);
        phone.group.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.045;

        const leftTargetX = stepRef.current === 0 ? -1.2 : -1.44;
        const rightTargetX = stepRef.current >= 1 ? 1.3 : 1.5;
        leftPlaque.group.position.x = THREE.MathUtils.damp(
          leftPlaque.group.position.x,
          leftTargetX,
          4.5,
          dt
        );
        rightPlaque.group.position.x = THREE.MathUtils.damp(
          rightPlaque.group.position.x,
          rightTargetX,
          4.5,
          dt
        );
        leftPlaque.group.position.y = 0.32 + (reducedMotion ? 0 : Math.sin(elapsed * 1.2) * 0.045);
        rightPlaque.group.position.y = -0.22 + (reducedMotion ? 0 : Math.cos(elapsed * 1.1) * 0.045);

        const pulseScale =
          stepRef.current === 1 && !reducedMotion
            ? 1 + (Math.sin(elapsed * 3.0) * 0.09 + 0.09)
            : 0.96;
        pulseRing.scale.setScalar(THREE.MathUtils.damp(pulseRing.scale.x, pulseScale, 6, dt));
        pulseMat.opacity = stepRef.current === 1 ? 0.65 : 0.28;
        outerHalo.rotation.z = reducedMotion ? 0 : elapsed * 0.08;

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

  if (contextLost) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D step-by-step Simpbook workflow visualization"
      className="h-[340px] w-full sm:h-[400px] cursor-grab active:cursor-grabbing select-none"
    />
  );
}

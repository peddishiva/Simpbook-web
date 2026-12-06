import { useRef, useState, type ReactNode, type PointerEvent } from 'react';
import { prefersReducedMotion } from '../../three/webglUtils';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTiltDeg = 6,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState(
    'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
  );
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = px - 0.5;
    const ny = py - 0.5;
    const rotY = nx * maxTiltDeg * 2;
    const rotX = -ny * maxTiltDeg * 2;
    setTransform(
      `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(8px)`
    );
    setGlarePos({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
    });
  };

  const handlePointerEnter = () => {
    if (!prefersReducedMotion()) {
      setHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTransform('perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transformStyle: 'preserve-3d',
        transition: hovered
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease',
      }}
      className={`relative ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-200"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(480px circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.08), transparent 55%)`,
        }}
      />
    </div>
  );
}

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

type Props = {
  children: React.ReactNode;
  intensity?: number;
  style?: React.CSSProperties;
  className?: string;
};

export function CardTilt({ children, intensity = 2.5, style, className }: Props) {
  const ref   = useRef<HTMLDivElement>(null);
  const rawX  = useMotionValue(0);
  const rawY  = useMotionValue(0);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const sX = useSpring(rawX, { stiffness: 110, damping: 22 });
  const sY = useSpring(rawY, { stiffness: 110, damping: 22 });
  const rotateX = useTransform(sY, [-0.5, 0.5], [ intensity, -intensity]);
  const rotateY = useTransform(sX, [-0.5, 0.5], [-intensity,  intensity]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current!.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width  - 0.5;
    const ny = (e.clientY - r.top)  / r.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    setGlowPos({
      x: ((nx + 0.5) * 100),
      y: ((ny + 0.5) * 100),
    });
  }

  function onLeave() {
    rawX.set(0);
    rawY.set(0);
    setGlowPos({ x: 50, y: 50 });
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", ...style }}
      className={className}
    >
      {children}

      {/* Specular highlight that actually tracks mouse */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          pointerEvents: "none",
          zIndex: 10,
          background: `radial-gradient(
            circle at ${glowPos.x.toFixed(1)}% ${glowPos.y.toFixed(1)}%,
            rgba(255,255,255,0.07) 0%,
            transparent 55%
          )`,
          transition: "background 0.08s ease",
        }}
      />
    </motion.div>
  );
}

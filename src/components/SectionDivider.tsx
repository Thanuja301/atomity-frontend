import { motion } from "framer-motion";

type Props = { flip?: boolean };

// Pre-computed x positions along the wave: M0,24 C200,4 400,44 600,24 C800,4 1000,44 1200,24
// We'll animate cx across 0→1200 and compute cy via the cubic bezier at each segment
function waveY(x: number): number {
  // Two cubic bezier segments: [0..600] and [600..1200]
  if (x <= 600) {
    const t = x / 600;
    // Cubic bezier: P0=24, P1=4, P2=44, P3=24
    return (
      (1-t)**3 * 24 +
      3*(1-t)**2*t * 4  +
      3*(1-t)*t**2 * 44 +
      t**3 * 24
    );
  } else {
    const t = (x - 600) / 600;
    return (
      (1-t)**3 * 24 +
      3*(1-t)**2*t * 4  +
      3*(1-t)*t**2 * 44 +
      t**3 * 24
    );
  }
}

export function SectionDivider({ flip = false }: Props) {
  const WAVE = "M0,24 C200,4 400,44 600,24 C800,4 1000,44 1200,24";

  // Dot travels 0→1200 over 2.4s
  const xKeyframes   = [0, 300, 600, 900, 1200];
  const yKeyframes   = xKeyframes.map(waveY);
  const timeOffsets  = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        height: "52px",
        overflow: "hidden",
        transform: flip ? "scaleY(-1)" : undefined,
        zIndex: 1,
        pointerEvents: "none",
      }}
    >
      <motion.svg
        viewBox="0 0 1200 48"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        {/* Base wave — draws in */}
        <motion.path
          d={WAVE}
          fill="none"
          stroke="var(--color-border-default)"
          strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Green accent layer — draws in with delay */}
        <motion.path
          d={WAVE}
          fill="none"
          stroke="var(--color-accent-green)"
          strokeWidth="1.5"
          strokeOpacity="0.28"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Traveling dot — manual cx/cy keyframes */}
        <motion.circle
          r="3.5"
          fill="var(--color-accent-green)"
          initial={{ cx: 0, cy: 24, opacity: 0 }}
          animate={{
            cx: xKeyframes,
            cy: yKeyframes,
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{
            duration: 2.4,
            delay: 0.6,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1.2,
            times: timeOffsets,
          }}
          style={{
            filter: "drop-shadow(0 0 5px var(--color-accent-green))",
          }}
        />

        {/* Second dot, offset by half cycle */}
        <motion.circle
          r="2"
          fill="var(--color-accent-green)"
          initial={{ cx: 600, cy: 24, opacity: 0 }}
          animate={{
            cx: [600, 900, 1200, 300, 600],
            cy: [waveY(600), waveY(900), waveY(1200), waveY(300), waveY(600)],
            opacity: [0, 0.5, 0.5, 0.5, 0],
          }}
          transition={{
            duration: 2.4,
            delay: 1.8,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1.2,
          }}
        />
      </motion.svg>
    </div>
  );
}

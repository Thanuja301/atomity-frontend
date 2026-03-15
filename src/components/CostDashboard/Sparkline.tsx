import { motion } from "framer-motion";
import { tokens } from "../../tokens";

type Props = {
  /** 6-8 data points, any scale */
  points: number[];
  width?: number;
  height?: number;
  active?: boolean;
};

function normalize(pts: number[]): number[] {
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  if (max === min) return pts.map(() => 0.5);
  return pts.map((p) => (p - min) / (max - min));
}

export function Sparkline({ points, width = 60, height = 22, active = false }: Props) {
  const norm = normalize(points);
  const n = norm.length;
  const pad = 2;
  const w = width  - pad * 2;
  const h = height - pad * 2;

  // Build SVG polyline path
  const coords = norm.map((v, i) => {
    const x = pad + (i / (n - 1)) * w;
    const y = pad + (1 - v) * h;
    return `${x},${y}`;
  });
  const polyline = coords.join(" ");

  // Filled area path
  const firstX = pad;
  const lastX  = pad + w;
  const bottom = pad + h;
  const areaPath = `M${firstX},${bottom} L${coords.join(" L")} L${lastX},${bottom} Z`;

  const isUp = norm[norm.length - 1] >= norm[0];
  const lineColor = isUp ? tokens.colors.accentGreen : tokens.colors.accentRed;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={`sg-${points[0]}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={isUp ? "var(--color-accent-green)" : "var(--color-accent-red)"} stopOpacity="0.25" />
          <stop offset="100%" stopColor={isUp ? "var(--color-accent-green)" : "var(--color-accent-red)"} stopOpacity="0"    />
        </linearGradient>
        <clipPath id={`clip-${points[0]}`}>
          <motion.rect
            x="0" y="0" height={height}
            initial={{ width: 0 }}
            animate={active ? { width } : { width: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        </clipPath>
      </defs>

      {/* Fill area */}
      <path
        d={areaPath}
        fill={`url(#sg-${points[0]})`}
        clipPath={`url(#clip-${points[0]})`}
      />

      {/* Line */}
      <motion.polyline
        points={polyline}
        fill="none"
        stroke={lineColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={active ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* End dot */}
      {active && (
        <motion.circle
          cx={pad + w}
          cy={pad + (1 - norm[norm.length - 1]) * h}
          r="2.5"
          fill={lineColor}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, type: "spring", stiffness: 400, damping: 18 }}
        />
      )}
    </svg>
  );
}

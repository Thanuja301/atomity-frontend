import { motion } from "framer-motion";
import { tokens } from "../../tokens";

const SKELETON_BARS = [
  { h: 180, delay: 0     },
  { h: 120, delay: 0.08  },
  { h: 150, delay: 0.16  },
  { h: 70,  delay: 0.24  },
];

export function LoadingSkeleton() {
  return (
    <div
      aria-label="Loading cloud cost data"
      aria-busy="true"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: tokens.spacing.lg,
        padding: "clamp(16px, 3vw, 28px)",
      }}
    >
      {/* Toolbar */}
      <div style={{ display: "flex", gap: "10px" }}>
        {[90, 130, 110, 70].map((w, i) => (
          <motion.div
            key={w}
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: `${w}px`,
              height: "32px",
              borderRadius: tokens.radius.full,
              background: tokens.colors.bgMuted,
              animation: `skeletonPulse 1.6s ease-in-out ${i * 0.15}s infinite`,
              transformOrigin: "left center",
            }}
          />
        ))}
      </div>

      {/* Bars that rise up */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: "clamp(12px, 2.5vw, 24px)", height: "216px", padding: "0 8px" }}>
        {SKELETON_BARS.map((bar, i) => (
          <motion.div
            key={i}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: bar.h, opacity: 1 }}
            transition={{ delay: bar.delay, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{
              flex: 1,
              borderRadius: tokens.radius.lg,
              background: `linear-gradient(180deg, ${tokens.colors.bgMuted} 0%, color-mix(in srgb, var(--color-bg-muted) 60%, transparent) 100%)`,
              animation: `skeletonPulse 1.6s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Table rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2px", borderTop: `1px solid ${tokens.colors.borderDefault}`, paddingTop: "12px" }}>
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.07, duration: 0.35, ease: "easeOut" }}
            style={{
              height: "46px",
              borderRadius: tokens.radius.sm,
              background: tokens.colors.bgMuted,
              animation: `skeletonPulse 1.6s ease-in-out ${0.3 + i * 0.1}s infinite`,
              opacity: 1 - i * 0.12,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes skeletonPulse {
          0%, 100% { opacity: 0.45; }
          50%       { opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}

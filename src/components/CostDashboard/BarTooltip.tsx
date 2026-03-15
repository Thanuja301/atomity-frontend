import { motion, AnimatePresence } from "framer-motion";
import { tokens } from "../../tokens";
import type { ClusterRow } from "../../hooks/useCloudMetrics";

type Props = {
  row: ClusterRow | null;
  anchorIndex: number;
  totalBars: number;
  visible: boolean;
};

const SEGMENTS = [
  { key: "cpu",     label: "CPU",     color: "var(--color-accent-green)" },
  { key: "ram",     label: "RAM",     color: "color-mix(in srgb, var(--color-accent-green) 75%, white)" },
  { key: "storage", label: "Storage", color: "color-mix(in srgb, var(--color-accent-green) 55%, white)" },
  { key: "network", label: "Network", color: "color-mix(in srgb, var(--color-accent-green) 38%, white)" },
  { key: "gpu",     label: "GPU",     color: "color-mix(in srgb, var(--color-accent-green) 22%, white)" },
] as const;

export function BarTooltip({ row, anchorIndex, totalBars, visible }: Props) {
  if (!row) return null;

  const rawTotal = row.metrics.cpu + row.metrics.ram + row.metrics.storage + row.metrics.network + row.metrics.gpu;
  // Flip tooltip to left if bar is in right half
  const flipLeft = anchorIndex >= totalBars / 2;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={row.id}
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0,  scale: 1    }}
          exit={{   opacity: 0, y: 6,  scale: 0.95 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          role="tooltip"
          style={{
            position: "absolute",
            bottom: "calc(100% + 12px)",
            ...(flipLeft ? { right: 0 } : { left: 0 }),
            width: "190px",
            background: tokens.colors.bgCard,
            border: `1px solid ${tokens.colors.borderAccent}`,
            borderRadius: tokens.radius.lg,
            padding: "12px 14px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.14)",
            zIndex: 40,
            pointerEvents: "none",
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: "10px" }}>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.9rem", color: tokens.colors.textPrimary, letterSpacing: "-0.02em" }}>
              {row.name}
            </p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: tokens.colors.textMuted, marginTop: "1px" }}>
              Total: <span style={{ color: tokens.colors.accentGreen, fontWeight: 600 }}>${rawTotal.toLocaleString()}</span>
            </p>
          </div>

          {/* Mini bar per segment */}
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {SEGMENTS.map((seg) => {
              const val  = row.metrics[seg.key];
              const pct  = rawTotal > 0 ? (val / rawTotal) * 100 : 0;
              return (
                <div key={seg.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                      {seg.label}
                    </span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textSecondary, fontWeight: 500 }}>
                      ${val.toLocaleString()}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div style={{ height: "3px", background: tokens.colors.bgMuted, borderRadius: "2px", overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                      style={{ height: "100%", background: seg.color, borderRadius: "2px" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Efficiency row */}
          <div
            style={{
              marginTop: "10px",
              paddingTop: "8px",
              borderTop: `1px solid ${tokens.colors.borderDefault}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Efficiency
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                fontWeight: 600,
                color: row.metrics.efficiency < 20 ? tokens.colors.accentRed
                  : row.metrics.efficiency < 45 ? tokens.colors.accentAmber
                  : tokens.colors.accentGreen,
              }}
            >
              {row.metrics.efficiency}%
            </span>
          </div>

          {/* Arrow */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: "-5px",
              ...(flipLeft ? { right: "20px" } : { left: "20px" }),
              width: "10px",
              height: "10px",
              background: tokens.colors.bgCard,
              border: `1px solid ${tokens.colors.borderAccent}`,
              borderTop: "none",
              borderLeft: "none",
              transform: "rotate(45deg)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

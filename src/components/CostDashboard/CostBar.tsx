import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { tokens } from "../../tokens";
import { useCountUp } from "../../hooks/useCountUp";
import { useParticleBurst } from "../../hooks/useParticleBurst";
import { useIdleFloat } from "../../hooks/useIdleFloat";
import { BarTooltip } from "./BarTooltip";
import type { ClusterRow } from "../../hooks/useCloudMetrics";

type Props = {
  row: ClusterRow;
  maxTotal: number;
  isVisible: boolean;
  index: number;
  totalBars: number;
  isSelected: boolean;
  periodMultiplier: number;   // morphs bar height per time period
  onDrillToPod?: () => void;  // fires confetti when drilling to pod
  onClick: () => void;
};

function total(m: ClusterRow["metrics"]) {
  return m.cpu + m.ram + m.storage + m.network + m.gpu;
}

const SEGMENT_DEFS = [
  { key: "cpu",     label: "CPU", opacity: 1.00 },
  { key: "ram",     label: "RAM", opacity: 0.75 },
  { key: "storage", label: "STG", opacity: 0.55 },
  { key: "network", label: "NET", opacity: 0.38 },
  { key: "gpu",     label: "GPU", opacity: 0.22 },
] as const;

export function CostBar({
  row, maxTotal, isVisible, index, totalBars,
  isSelected, periodMultiplier, onClick,
}: Props) {
  const { burst } = useParticleBurst();
  const [hovered, setHovered] = useState(false);
  const idle = useIdleFloat(5000);

  const rawTotal   = total(row.metrics);
  const scaledTotal = Math.round(rawTotal * periodMultiplier);
  const scaledMax   = Math.round(maxTotal  * periodMultiplier);

  const heightPct = scaledMax > 0 ? (scaledTotal / scaledMax) * 100 : 0;
  const MAX_H     = 200;
  const targetH   = Math.round((heightPct / 100) * MAX_H);

  const countedTotal = useCountUp(scaledTotal, 900, isVisible);

  const efficiencyColor =
    row.metrics.efficiency < 20 ? tokens.colors.accentRed
    : row.metrics.efficiency < 45 ? tokens.colors.accentAmber
    : tokens.colors.accentGreen;

  function handleClick(e: React.MouseEvent) {
    burst(e.clientX, e.clientY);
    onClick();
  }

  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", flex: 1, cursor: "pointer", position: "relative" }}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-describedby={`tooltip-${row.id}`}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {/* Tooltip */}
      <div id={`tooltip-${row.id}`} style={{ position: "absolute", bottom: "100%", left: 0, right: 0, zIndex: 40, marginBottom: "8px" }}>
        <BarTooltip row={hovered ? row : null} anchorIndex={index} totalBars={totalBars} visible={hovered} />
      </div>

      {/* Bar container */}
      <div style={{ width: "100%", height: `${MAX_H}px`, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <motion.div
          initial={{ height: 0, opacity: 0, y: 0 }}
          animate={
            isVisible
              ? idle && !hovered && !isSelected
                ? { height: targetH, opacity: 1, y: [0, -4, 0] }
                : { height: targetH, opacity: 1, y: 0 }
              : { height: 0, opacity: 0, y: 0 }
          }
          transition={
            idle && !hovered && !isSelected
              ? { height: { duration: 0.7, delay: index * 0.09, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.25 }, y: { duration: 2.5, delay: index * 0.3, repeat: Infinity, ease: "easeInOut" } }
              : { height: { duration: 0.7, delay: index * 0.09, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.25, delay: index * 0.09 } }
          }
          whileHover={{ scaleX: 1.06 }}
          style={{
            width: "100%",
            borderRadius: tokens.radius.lg,
            overflow: "hidden",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            boxShadow: isSelected
              ? "0 0 0 2px var(--color-accent-green), 0 12px 32px color-mix(in srgb, var(--color-accent-green) 35%, transparent)"
              : hovered
              ? "0 8px 24px color-mix(in srgb, var(--color-accent-green) 20%, transparent)"
              : "0 2px 8px rgba(0,0,0,0.06)",
            transition: "box-shadow 0.25s ease",
          }}
        >
          {/* Stacked segments */}
          {SEGMENT_DEFS.map((seg, si) => {
            const segFrac = rawTotal > 0 ? row.metrics[seg.key] / rawTotal : 0;
            return (
              <motion.div
                key={seg.key}
                animate={isVisible ? { flex: segFrac } : { flex: 0 }}
                initial={{ flex: 0 }}
                transition={{ duration: 0.7, delay: index * 0.09 + si * 0.04, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: "var(--color-accent-green)",
                  opacity: isSelected ? Math.min(seg.opacity * 1.15, 1) : seg.opacity,
                  transition: "opacity 0.25s ease",
                  position: "relative",
                  minHeight: segFrac > 0 ? "2px" : 0,
                }}
              >
                {segFrac > 0.16 && targetH > 80 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={isVisible ? { opacity: 0.75 } : { opacity: 0 }}
                    transition={{ delay: index * 0.09 + 0.58 }}
                    style={{
                      position: "absolute",
                      right: "7px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.57rem",
                      fontWeight: 600,
                      color: "white",
                      letterSpacing: "0.06em",
                      pointerEvents: "none",
                    }}
                  >
                    {seg.label}
                  </motion.span>
                )}
              </motion.div>
            );
          })}

          {/* Shimmer sweep on entrance */}
          <motion.div
            aria-hidden="true"
            initial={{ x: "-110%" }}
            animate={isVisible ? { x: "210%" } : { x: "-110%" }}
            transition={{ duration: 0.9, delay: index * 0.11 + 0.44, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.38) 50%, transparent 75%)",
              pointerEvents: "none",
            }}
          />

          {/* Hover breathing glow */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.14, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3, repeat: Infinity }}
                style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.22)", pointerEvents: "none" }}
              />
            )}
          </AnimatePresence>

          {/* Efficiency badge */}
          {targetH > 52 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.65 }}
              animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0 }}
              transition={{ delay: index * 0.09 + 0.64, type: "spring", stiffness: 320, damping: 22 }}
              style={{
                position: "absolute",
                bottom: "9px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(4px)",
                borderRadius: tokens.radius.full,
                padding: "2px 8px",
                fontSize: "0.62rem",
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                color: efficiencyColor,
                whiteSpace: "nowrap",
                border: `1px solid ${efficiencyColor}`,
                zIndex: 2,
              }}
            >
              {row.metrics.efficiency}%
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Label */}
      <motion.p
        animate={{ color: isSelected ? "var(--color-pill-text)" : hovered ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}
        style={{ fontFamily: "var(--font-body)", fontSize: "0.8125rem", fontWeight: isSelected || hovered ? 600 : 500, letterSpacing: "-0.01em", textAlign: "center" }}
      >
        {row.name}
      </motion.p>

      {/* Count-up total — re-animates when period changes via key */}
      <motion.p
        key={`${row.id}-${periodMultiplier}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: tokens.colors.textMuted, letterSpacing: "0.02em" }}
      >
        ${countedTotal.toLocaleString()}
      </motion.p>
    </div>
  );
}

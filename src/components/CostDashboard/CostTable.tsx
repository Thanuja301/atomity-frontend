import { motion } from "framer-motion";
import { tokens } from "../../tokens";
import { useCountUp } from "../../hooks/useCountUp";
import { Sparkline } from "./Sparkline";
import type { ClusterRow } from "../../hooks/useCloudMetrics";

type Props = {
  rows: ClusterRow[];
  isVisible: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
  timePeriod?: string;
};

const COLUMNS = [
  { key: "cpu",        label: "CPU"        },
  { key: "ram",        label: "RAM"        },
  { key: "storage",    label: "Storage"    },
  { key: "network",    label: "Network"    },
  { key: "gpu",        label: "GPU"        },
  { key: "efficiency", label: "Efficiency" },
] as const;

// Seed deterministic sparkline history from the metric value
function genSparkline(seed: number, length = 7): number[] {
  const pts: number[] = [];
  let v = seed;
  for (let i = 0; i < length; i++) {
    // Simple LCG-style jitter
    v = Math.abs(Math.sin(v * 9301 + i * 49297) * 233280) % 1;
    pts.push(seed * (0.7 + v * 0.6));
  }
  return pts;
}

function EfficiencyBadge({ value }: { value: number }) {
  const color =
    value < 20 ? tokens.colors.accentRed
    : value < 45 ? tokens.colors.accentAmber
    : tokens.colors.accentGreen;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontFamily: "var(--font-mono)", fontSize: "0.8rem", fontWeight: 500, color }}>
      <motion.span
        animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }}
      />
      {value}%
    </span>
  );
}

function AnimatedCell({ value, active, delay }: { value: number; active: boolean; index: number; delay: number }) {
  const counted = useCountUp(value, 700, active);
  return (
    <motion.td
      initial={{ opacity: 0 }}
      animate={active ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.3, delay }}
      style={{ padding: "14px 12px", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: tokens.colors.textSecondary, textAlign: "right", whiteSpace: "nowrap" }}
    >
      ${counted.toLocaleString()}
    </motion.td>
  );
}

function TotalCell({ value, active, delay }: { value: number; active: boolean; delay: number }) {
  const counted = useCountUp(value, 800, active);
  return (
    <motion.td
      initial={{ opacity: 0 }}
      animate={active ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.3, delay }}
      style={{ padding: "14px 12px", fontFamily: "var(--font-mono)", fontSize: "0.8125rem", fontWeight: 600, color: tokens.colors.textPrimary, textAlign: "right", whiteSpace: "nowrap" }}
    >
      ${counted.toLocaleString()}
    </motion.td>
  );
}

export function CostTable({ rows, isVisible, selectedId, onSelect, timePeriod = "Last 30 Days" }: Props) {
  return (
    <div style={{ width: "100%", overflowX: "auto", borderTop: `1px solid ${tokens.colors.borderDefault}`, marginTop: "8px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }} aria-label="Cloud cost breakdown table">
        <thead>
          <tr>
            {/* Name col */}
            <th style={{ padding: "10px 12px", textAlign: "left", fontFamily: "var(--font-mono)", fontSize: "0.68rem", fontWeight: 500, color: tokens.colors.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", borderBottom: `1px solid ${tokens.colors.borderDefault}` }} />
            {/* Sparkline col */}
            <th scope="col" style={{ padding: "10px 12px", fontFamily: "var(--font-mono)", fontSize: "0.68rem", fontWeight: 500, color: tokens.colors.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", borderBottom: `1px solid ${tokens.colors.borderDefault}`, whiteSpace: "nowrap" }}>
              Trend
            </th>
            {COLUMNS.map((col) => (
              <th key={col.key} scope="col" style={{ padding: "10px 12px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: "0.68rem", fontWeight: 500, color: tokens.colors.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", borderBottom: `1px solid ${tokens.colors.borderDefault}`, whiteSpace: "nowrap" }}>
                {col.label}
              </th>
            ))}
            <th scope="col" style={{ padding: "10px 12px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: "0.68rem", fontWeight: 600, color: tokens.colors.textPrimary, textTransform: "uppercase", letterSpacing: "0.07em", borderBottom: `1px solid ${tokens.colors.borderDefault}` }}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => {
            const isSelected = selectedId === row.id;
            const rowTotal   = row.metrics.cpu + row.metrics.ram + row.metrics.storage + row.metrics.network + row.metrics.gpu;
            const rowDelay   = rowIdx * 0.07;
            // Vary sparkline shape by time period so it responds to filter changes
            const periodSeed = { "Last 7 Days": 1, "Last 30 Days": 2, "Last 90 Days": 3, "YTD": 4 }[timePeriod] ?? 2;
            const sparkPts   = genSparkline((rowTotal / 100) * periodSeed * 0.5, 8);

            return (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0, x: -12 }}
                animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                transition={{ duration: 0.38, delay: 0.18 + rowDelay, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelect(row.id)}
                className="table-row-ripple"
                whileHover={{ backgroundColor: "color-mix(in srgb, var(--color-accent-green) 5%, transparent)" } as never}
                style={{
                  cursor: "pointer",
                  background: isSelected ? tokens.colors.accentGreenDim : "transparent",
                  transition: "background 0.2s ease",
                }}
                role="row"
                aria-selected={isSelected}
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && onSelect(row.id)}
              >
                {/* Name */}
                <td style={{
                  padding: "13px 12px",
                  fontFamily: "var(--font-body)",
                  fontSize: "0.875rem",
                  fontWeight: isSelected ? 700 : 600,
                  color: isSelected ? tokens.colors.pillText : tokens.colors.textPrimary,
                  whiteSpace: "nowrap",
                  transition: "color 0.2s ease",
                  borderBottom: rowIdx < rows.length - 1 ? `1px solid ${tokens.colors.borderDefault}` : "none",
                }}>
                  {row.name}
                </td>

                {/* Sparkline */}
                <motion.td
                  initial={{ opacity: 0 }}
                  animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 + rowDelay }}
                  style={{
                    padding: "13px 12px",
                    borderBottom: rowIdx < rows.length - 1 ? `1px solid ${tokens.colors.borderDefault}` : "none",
                  }}
                >
                  <Sparkline points={sparkPts} width={64} height={24} active={isVisible} />
                </motion.td>

                {/* CPU, RAM, Storage, Network, GPU */}
                {(["cpu", "ram", "storage", "network", "gpu"] as const).map((key, ci) => (
                  <AnimatedCell
                    key={key}
                    value={row.metrics[key]}
                    active={isVisible}
                    index={ci}
                    delay={0.25 + rowDelay + ci * 0.04}
                  />
                ))}

                {/* Efficiency */}
                <motion.td
                  initial={{ opacity: 0 }}
                  animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.3, delay: 0.25 + rowDelay + 0.25 }}
                  style={{ padding: "13px 12px", textAlign: "right", borderBottom: rowIdx < rows.length - 1 ? `1px solid ${tokens.colors.borderDefault}` : "none" }}
                >
                  <EfficiencyBadge value={row.metrics.efficiency} />
                </motion.td>

                {/* Total */}
                <TotalCell value={rowTotal} active={isVisible} delay={0.3 + rowDelay + 0.3} />
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import {
  motion, AnimatePresence,
  useMotionValue, useTransform, useSpring,
} from "framer-motion";
import { tokens } from "../../tokens";
import { useCountUp } from "../../hooks/useCountUp";
import type { ClusterRow } from "../../hooks/useCloudMetrics";

/* ─── Types ──────────────────────────────────────────────────────────── */

type Props = {
  row: ClusterRow | null;
  allRows: ClusterRow[];          // for comparison
  onClose: () => void;
  onDrillIn: () => void;          // drill into namespaces from modal CTA
  periodMultiplier: number;
};

/* ─── Constants ──────────────────────────────────────────────────────── */

const RESOURCE_DEFS = [
  { key: "cpu",     label: "CPU",     icon: "⚡" },
  { key: "ram",     label: "RAM",     icon: "🧠" },
  { key: "storage", label: "Storage", icon: "💾" },
  { key: "network", label: "Network", icon: "🌐" },
  { key: "gpu",     label: "GPU",     icon: "🔮" },
] as const;

const CLUSTER_COLORS: Record<string, string> = {
  "Cluster A":   "var(--color-accent-green)",
  "Cluster B":   "var(--cluster-blue,  #52C4F5)",
  "Cluster C":   "var(--cluster-amber, #F5A623)",
  "Cluster D":   "var(--cluster-purple,#C87EFF)",
  "Namespace A": "var(--color-accent-green)",
  "Namespace B": "var(--cluster-blue,  #52C4F5)",
  "Pod A":       "var(--color-accent-green)",
};

function getColor(name: string) {
  return CLUSTER_COLORS[name] ?? tokens.colors.accentGreen;
}

const CLUSTER_TAGS: Record<string, string[]> = {
  "Cluster A": ["prod", "us-east-1", "team-platform"],
  "Cluster B": ["staging", "eu-west-1", "team-data"],
  "Cluster C": ["dev", "ap-south-1", "team-ml"],
  "Cluster D": ["prod", "us-west-2", "team-api"],
};

const NS_NAMES = ["auth", "gateway", "analytics", "worker"];

/* ─── Helpers ────────────────────────────────────────────────────────── */

function rowTotal(r: ClusterRow) {
  return r.metrics.cpu + r.metrics.ram + r.metrics.storage + r.metrics.network + r.metrics.gpu;
}

function genTimeline(seed: number): number[] {
  return Array.from({ length: 24 }, (_, i) => {
    const wave  = Math.sin((i / 23) * Math.PI * 3 + seed) * 0.3;
    const noise = (Math.abs(Math.sin(seed * 9301 + i * 49297)) % 1) * 0.4;
    return Math.max(0.05, Math.min(1, 0.5 + wave + noise - 0.2));
  });
}

/* ─── RippleRings — burst from bar on open ───────────────────────────── */

function RippleRings({ color }: { color: string }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, borderRadius: "inherit", overflow: "hidden" }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          initial={{ scale: 0.4, opacity: 0.6 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 0.9, delay: i * 0.18, ease: "easeOut" }}
          style={{
            position: "absolute",
            inset: 0,
            margin: "auto",
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            border: `2px solid ${color}`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── SVG Donut ring ─────────────────────────────────────────────────── */

function RingChart({ row, active, color }: { row: ClusterRow; active: boolean; color: string }) {
  const total = rowTotal(row);
  const R = 50, STROKE = 10;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const segs = RESOURCE_DEFS.map((def, i) => {
    const frac = total > 0 ? row.metrics[def.key] / total : 0;
    const dash = frac * C;
    const rot  = (offset / C) * 360 - 90;
    offset    += dash + 1.5;
    const opacity = 1 - i * 0.17;
    return { ...def, dash, rot, opacity, frac };
  });

  return (
    <div style={{ position: "relative", width: "120px", height: "120px", flexShrink: 0 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={R} fill="none" stroke="var(--color-bg-muted)" strokeWidth={STROKE} />
        {segs.map((s, i) => (
          <motion.circle
            key={s.key}
            cx="60" cy="60" r={R}
            fill="none"
            stroke={color}
            strokeOpacity={s.opacity}
            strokeWidth={STROKE}
            strokeLinecap="butt"
            strokeDasharray={`${s.dash} ${C}`}
            transform={`rotate(${s.rot - 90}, 60, 60)`}
            initial={{ strokeDasharray: `0 ${C}` }}
            animate={active ? { strokeDasharray: `${s.dash} ${C - s.dash}` } : { strokeDasharray: `0 ${C}` }}
            transition={{ duration: 0.7, delay: 0.2 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <motion.span
          initial={{ opacity: 0, scale: 0.6 }}
          animate={active ? { opacity: 1, scale: 1 } : { opacity: 0 }}
          transition={{ delay: 0.65, type: "spring", stiffness: 300, damping: 20 }}
          style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.82rem", color, letterSpacing: "-0.03em", lineHeight: 1 }}
        >
          ${(total / 1000).toFixed(1)}k
        </motion.span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5rem", color: tokens.colors.textMuted, letterSpacing: "0.05em", textTransform: "uppercase", marginTop: "2px" }}>total</span>
      </div>
    </div>
  );
}

/* ─── Live metrics ticker ────────────────────────────────────────────── */

function LiveMetricTicker({ label, base, unit }: { label: string; base: number; unit: string }) {
  const [val, setVal] = useState(base);
  const [dir, setDir] = useState<"up" | "dn">("up");

  useEffect(() => {
    const id = setInterval(() => {
      const delta = (Math.random() - 0.48) * base * 0.06;
      setVal((v) => Math.max(1, Math.round(v + delta)));
      setDir(delta >= 0 ? "up" : "dn");
    }, 1800 + Math.random() * 1200);
    return () => clearInterval(id);
  }, [base]);

  const color = dir === "up" ? tokens.colors.accentGreen : tokens.colors.accentRed;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "8px 12px", background: tokens.colors.bgMuted, borderRadius: tokens.radius.md, flex: 1, minWidth: "70px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <motion.span
          key={val}
          initial={{ y: dir === "up" ? 6 : -6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.22 }}
          style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.9rem", color: tokens.colors.textPrimary, letterSpacing: "-0.03em" }}
        >
          {val.toLocaleString()}
        </motion.span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: tokens.colors.textMuted }}>{unit}</span>
        <motion.span
          key={dir + val}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ fontSize: "0.6rem", color, marginLeft: "auto" }}
        >
          {dir === "up" ? "▲" : "▼"}
        </motion.span>
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.55rem", color: tokens.colors.textMuted, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
    </div>
  );
}

/* ─── Resource row ───────────────────────────────────────────────────── */

function ResourceRow({ icon, label, value, total, delay, active, color }: {
  icon: string; label: string; value: number; total: number;
  delay: number; active: boolean; color: string;
}) {
  const pct     = total > 0 ? (value / total) * 100 : 0;
  const counted = useCountUp(value, 700, active);
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={active ? { opacity: 1, x: 0 } : { opacity: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ display: "flex", alignItems: "center", gap: "8px" }}
    >
      <span style={{ fontSize: "0.85rem", width: "16px", textAlign: "center", flexShrink: 0 }}>{icon}</span>
      <span style={{ fontFamily: "var(--font-body)", fontSize: "0.75rem", color: tokens.colors.textSecondary, width: "55px", flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: "4px", background: tokens.colors.bgMuted, borderRadius: "2px", overflow: "hidden" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={active ? { width: `${pct}%` } : { width: 0 }}
          transition={{ duration: 0.55, delay: delay + 0.08, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: "100%", background: color, borderRadius: "2px" }}
        />
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: tokens.colors.textMuted, width: "62px", textAlign: "right", flexShrink: 0 }}>
        ${counted.toLocaleString()}
      </span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, width: "28px", textAlign: "right", flexShrink: 0 }}>
        {pct.toFixed(0)}%
      </span>
    </motion.div>
  );
}

/* ─── Comparison bar ─────────────────────────────────────────────────── */

function ComparisonBar({ row, allRows, active, color }: { row: ClusterRow; allRows: ClusterRow[]; active: boolean; color: string }) {
  const myTotal   = rowTotal(row);
  const avgTotal  = allRows.length > 0 ? allRows.reduce((s, r) => s + rowTotal(r), 0) / allRows.length : myTotal;
  const maxTotal  = Math.max(...allRows.map(rowTotal), myTotal);
  const myPct     = (myTotal / maxTotal) * 100;
  const avgPct    = (avgTotal / maxTotal) * 100;
  const isAbove   = myTotal > avgTotal;
  const diffPct   = avgTotal > 0 ? Math.abs(((myTotal - avgTotal) / avgTotal) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0 }}
      transition={{ delay: 0.55, duration: 0.35 }}
      style={{ display: "flex", flexDirection: "column", gap: "6px" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          vs cluster avg
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", fontWeight: 600, color: isAbove ? tokens.colors.accentRed : tokens.colors.accentGreen }}>
          {isAbove ? "+" : "-"}{diffPct.toFixed(1)}% {isAbove ? "above" : "below"} avg
        </span>
      </div>
      {/* This cluster */}
      <div style={{ position: "relative", height: "6px", background: tokens.colors.bgMuted, borderRadius: "3px", overflow: "visible" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={active ? { width: `${myPct}%` } : { width: 0 }}
          transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: "absolute", top: 0, left: 0, height: "100%", background: color, borderRadius: "3px" }}
        />
        {/* Avg marker line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={active ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 0.9 }}
          style={{
            position: "absolute",
            top: "-3px",
            left: `${avgPct}%`,
            width: "2px",
            height: "12px",
            background: tokens.colors.textMuted,
            borderRadius: "1px",
            transform: "translateX(-50%)",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: tokens.colors.textMuted }}>
          {row.name}: ${myTotal.toLocaleString()}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: tokens.colors.textMuted }}>
          Avg: ${Math.round(avgTotal).toLocaleString()}
        </span>
      </div>
    </motion.div>
  );
}

/* ─── Namespace preview cards ────────────────────────────────────────── */

function NamespaceCards({ row, active, color }: { row: ClusterRow; active: boolean; color: string }) {
  const total = rowTotal(row);
  // Generate 4 namespace fractions seeded from row data
  const fracs = NS_NAMES.map((_, i) => {
    const seed = (row.id * 17 + i * 31) % 100;
    return 0.1 + (seed / 100) * 0.4;
  });
  const fracSum = fracs.reduce((a, b) => a + b, 0);
  const costs   = fracs.map((f) => Math.round((f / fracSum) * total));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "2px" }}>
        Namespaces (4)
      </span>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {NS_NAMES.map((ns, i) => (
          <motion.div
            key={ns}
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={active ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0 }}
            transition={{ delay: 0.5 + i * 0.08, type: "spring", stiffness: 280, damping: 22 }}
            whileHover={{ y: -2, boxShadow: `0 4px 14px color-mix(in srgb, ${color} 25%, transparent)` }}
            style={{
              flex: "1 1 calc(50% - 6px)",
              minWidth: "90px",
              padding: "8px 10px",
              background: tokens.colors.bgMuted,
              border: `1px solid ${tokens.colors.borderDefault}`,
              borderRadius: tokens.radius.md,
              cursor: "default",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: tokens.colors.textSecondary, fontWeight: 600 }}>{ns}</span>
              <span
                style={{
                  width: "6px", height: "6px", borderRadius: "50%",
                  background: fracs[i] / fracSum > 0.28 ? tokens.colors.accentAmber : color,
                  display: "inline-block",
                }}
              />
            </div>
            {/* Mini bar */}
            <div style={{ height: "3px", background: tokens.colors.borderDefault, borderRadius: "2px", overflow: "hidden", marginBottom: "4px" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={active ? { width: `${(fracs[i] / fracSum) * 100}%` } : { width: 0 }}
                transition={{ duration: 0.5, delay: 0.55 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                style={{ height: "100%", background: color, opacity: 0.8 + i * 0.05 > 1 ? 1 : 0.8 - i * 0.1 }}
              />
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: tokens.colors.textMuted }}>
              ${costs[i].toLocaleString()}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─── Tag badges ─────────────────────────────────────────────────────── */

function TagBadges({ name, active }: { name: string; active: boolean }) {
  const tags = CLUSTER_TAGS[name] ?? ["prod", "us-east-1", "platform"];
  const tagColors: Record<string, string> = {
    prod: tokens.colors.accentGreen,
    staging: tokens.colors.accentAmber,
    dev: tokens.colors.accentRed,
  };

  return (
    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
      {tags.map((tag, i) => {
        const isPrimary = tag === "prod" || tag === "staging" || tag === "dev";
        const c = tagColors[tag] ?? tokens.colors.textMuted;
        return (
          <motion.span
            key={tag}
            initial={{ opacity: 0, x: -6, scale: 0.9 }}
            animate={active ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0 }}
            transition={{ delay: 0.08 + i * 0.06, type: "spring", stiffness: 300, damping: 22 }}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.6rem",
              fontWeight: 500,
              letterSpacing: "0.05em",
              padding: "2px 8px",
              borderRadius: tokens.radius.full,
              background: isPrimary ? `color-mix(in srgb, ${c} 12%, transparent)` : tokens.colors.bgMuted,
              border: `1px solid ${isPrimary ? `color-mix(in srgb, ${c} 40%, transparent)` : tokens.colors.borderDefault}`,
              color: isPrimary ? c : tokens.colors.textMuted,
            }}
          >
            {tag}
          </motion.span>
        );
      })}
    </div>
  );
}

/* ─── Timeline with alert threshold ─────────────────────────────────── */

function TimelineChart({ points, active, alertPct = 0.8 }: { points: number[]; active: boolean; alertPct?: number }) {
  const W = 280, H = 64, padX = 4, padY = 6;
  const w = W - padX * 2, h = H - padY * 2;
  const xs = points.map((_, i) => padX + (i / (points.length - 1)) * w);
  const ys = points.map((v) => padY + (1 - v) * h);

  const linePath = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${xs[xs.length - 1]},${H - padY} L${xs[0]},${H - padY} Z`;
  const alertY   = padY + (1 - alertPct) * h;
  const peakIdx  = points.indexOf(Math.max(...points));
  const aboveAlert = points.filter((p) => p > alertPct).length;

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
          24h activity
        </span>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {aboveAlert > 0 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={active ? { opacity: 1, scale: 1 } : { opacity: 0 }}
              transition={{ delay: 1.5 }}
              style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: tokens.colors.accentAmber, display: "flex", alignItems: "center", gap: "3px" }}
            >
              ⚠ {aboveAlert}h above threshold
            </motion.span>
          )}
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: tokens.colors.accentGreen }}>
            Peak @ {peakIdx}:00
          </span>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block", height: `${H}px` }}>
        <defs>
          <linearGradient id="modal-tl-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent-green)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-accent-green)" stopOpacity="0" />
          </linearGradient>
          <clipPath id="modal-tl-clip">
            <motion.rect
              x="0" y="0" height={H}
              initial={{ width: 0 }}
              animate={active ? { width: W } : { width: 0 }}
              transition={{ duration: 1.1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            />
          </clipPath>
        </defs>

        {/* Area */}
        <path d={areaPath} fill="url(#modal-tl-grad)" clipPath="url(#modal-tl-clip)" />

        {/* Alert threshold line */}
        <motion.line
          x1={padX} y1={alertY} x2={W - padX} y2={alertY}
          stroke="var(--color-accent-amber)"
          strokeWidth="1"
          strokeDasharray="4 3"
          initial={{ opacity: 0 }}
          animate={active ? { opacity: 0.7 } : { opacity: 0 }}
          transition={{ delay: 1.2 }}
        />
        <motion.text
          x={W - padX - 2}
          y={alertY - 3}
          textAnchor="end"
          initial={{ opacity: 0 }}
          animate={active ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 1.3 }}
          style={{ fontFamily: "var(--font-mono)", fontSize: "6px", fill: "var(--color-accent-amber)" }}
        >
          alert threshold
        </motion.text>

        {/* Line */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="var(--color-accent-green)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={active ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.2, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Peak dot with ripple */}
        {active && (
          <>
            <motion.circle
              cx={xs[peakIdx]} cy={ys[peakIdx]} r="7"
              fill="var(--color-accent-green)"
              fillOpacity="0.15"
              initial={{ scale: 0 }} animate={{ scale: [1, 1.8, 1] }}
              transition={{ delay: 1.4, duration: 1.2, repeat: Infinity }}
            />
            <motion.circle
              cx={xs[peakIdx]} cy={ys[peakIdx]} r="3.5"
              fill="var(--color-accent-green)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1.35, type: "spring", stiffness: 400, damping: 16 }}
              style={{ filter: "drop-shadow(0 0 4px var(--color-accent-green))" }}
            />
          </>
        )}

        {/* Hour labels */}
        {[0, 6, 12, 18, 23].map((hr) => (
          <text key={hr} x={xs[hr]} y={H - 1} textAnchor="middle"
            style={{ fontFamily: "var(--font-mono)", fontSize: "6.5px", fill: "var(--color-text-muted)" }}
          >{hr}h</text>
        ))}
      </svg>
    </div>
  );
}

/* ─── Health Score ───────────────────────────────────────────────────── */

function HealthScore({ score, active }: { score: number; active: boolean }) {
  const color = score < 20 ? tokens.colors.accentRed : score < 45 ? tokens.colors.accentAmber : tokens.colors.accentGreen;
  const label = score < 20 ? "Critical" : score < 45 ? "Degraded" : score < 70 ? "Healthy" : "Optimal";
  const counted = useCountUp(score, 900, active);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={active ? { opacity: 1, scale: 1 } : { opacity: 0 }}
      transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 20 }}
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: "2px",
        padding: "8px 14px",
        background: `color-mix(in srgb, ${color} 10%, transparent)`,
        border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
        borderRadius: tokens.radius.md,
        minWidth: "72px",
      }}
    >
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color, letterSpacing: "-0.04em", lineHeight: 1 }}>{counted}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.55rem", color, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</span>
    </motion.div>
  );
}

/* ─── Main Modal ─────────────────────────────────────────────────────── */

export function ClusterInfoModal({ row, allRows, onClose, onDrillIn }: Props) {
  // Escape to close
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = row ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [row]);

  // 3D tilt
  const panelRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const rotX = useTransform(sy, [-0.5, 0.5], [2.5, -2.5]);
  const rotY = useTransform(sx, [-0.5, 0.5], [-2.5, 2.5]);

  function onPanelMove(e: React.MouseEvent) {
    const r = panelRef.current!.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width  - 0.5);
    my.set((e.clientY - r.top)  / r.height - 0.5);
  }
  function onPanelLeave() { mx.set(0); my.set(0); }

  const isOpen    = !!row;
  const total     = row ? rowTotal(row) : 0;
  const timeline  = row ? genTimeline(total / 1000) : [];
  const color     = row ? getColor(row.name) : tokens.colors.accentGreen;
  // Alert threshold: flag if any hour exceeds 80% of peak
  const alertPct  = 0.78;

  return (
    <AnimatePresence>
      {isOpen && row && (
        <>
          {/* Backdrop */}
          <motion.div
            key="bd"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", zIndex: 500 }}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${row.name} details`}
            ref={panelRef}
            onMouseMove={onPanelMove}
            onMouseLeave={onPanelLeave}
            initial={{ opacity: 0, scale: 0.86, y: 48 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{   opacity: 0, scale: 0.92,  y: 24 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "fixed", inset: 0, margin: "auto",
              width: "min(620px, calc(100vw - 24px))",
              height: "fit-content",
              maxHeight: "calc(100vh - 40px)",
              overflowY: "auto",
              zIndex: 501,
              rotateX: rotX, rotateY: rotY,
              transformStyle: "preserve-3d",
              background: tokens.colors.bgCard,
              border: `1.5px solid color-mix(in srgb, ${color} 40%, var(--color-border-default))`,
              borderRadius: tokens.radius.xl,
              boxShadow: `0 32px 80px rgba(0,0,0,0.3), 0 0 0 1px color-mix(in srgb, ${color} 8%, transparent), 0 0 60px color-mix(in srgb, ${color} 12%, transparent)`
            } as React.CSSProperties}
          >
            {/* Ripple rings on enter */}
            <RippleRings color={color} />

            {/* Top accent bar */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: "absolute", top: 0, left: 0, right: 0, height: "3px",
                background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                borderRadius: `${tokens.radius.xl} ${tokens.radius.xl} 0 0`,
                transformOrigin: "center",
                boxShadow: `0 0 12px ${color}`,
              }}
            />

            <div style={{ padding: "clamp(16px, 3vw, 24px)", position: "relative", zIndex: 1 }}>

              {/* ── Header ── */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.08 }}
                style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Live badge + tags row */}
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <motion.span
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                        style={{ width: "7px", height: "7px", borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }}
                      />
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>
                        Live
                      </span>
                    </div>
                    <TagBadges name={row.name} active={isOpen} />
                  </div>

                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(1.25rem, 3vw, 1.6rem)", color: tokens.colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: "3px" }}>
                    {row.name}
                  </h2>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", color: tokens.colors.textMuted }}>
                    ID #{row.id.toString().padStart(4, "0")} · AWS · 12 nodes · {row.metrics.efficiency > 50 ? "Autoscaling ON" : "Autoscaling OFF"}
                  </p>
                </div>

                {/* Health + close */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginLeft: "12px" }}>
                  <HealthScore score={row.metrics.efficiency} active={isOpen} />
                  <motion.button
                    onClick={onClose}
                    whileHover={{ scale: 1.12, rotate: 90 }}
                    whileTap={{ scale: 0.88 }}
                    transition={{ duration: 0.18 }}
                    aria-label="Close"
                    style={{
                      width: "30px", height: "30px", borderRadius: "50%",
                      background: tokens.colors.bgMuted,
                      border: `1px solid ${tokens.colors.borderDefault}`,
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: tokens.colors.textMuted,
                      flexShrink: 0,
                    }}
                  >
                    ✕
                  </motion.button>
                </div>
              </motion.div>

              {/* ── Live metrics row ── */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                style={{ display: "flex", gap: "6px", marginBottom: "14px", flexWrap: "wrap" }}
              >
                <LiveMetricTicker label="CPU util"    base={Math.round(row.metrics.cpu / 100)}    unit="cores" />
                <LiveMetricTicker label="RAM used"    base={Math.round(row.metrics.ram / 80)}     unit="GB"    />
                <LiveMetricTicker label="Req/s"       base={120 + (row.id % 5) * 40}              unit="rps"   />
                <LiveMetricTicker label="Latency"     base={18  + (row.id % 4) * 8}               unit="ms"    />
              </motion.div>

              {/* ── Ring + resource bars ── */}
              <div style={{ display: "flex", gap: "16px", marginBottom: "14px", flexWrap: "wrap", alignItems: "flex-start" }}>
                <RingChart row={row} active={isOpen} color={color} />
                <div style={{ flex: 1, minWidth: "180px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {RESOURCE_DEFS.map((def, i) => (
                    <ResourceRow
                      key={def.key}
                      icon={def.icon}
                      label={def.label}
                      value={row.metrics[def.key]}
                      total={total}
                      delay={0.18 + i * 0.07}
                      active={isOpen}
                      color={color}
                    />
                  ))}
                </div>
              </div>

              {/* ── Comparison bar ── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                style={{ marginBottom: "14px", padding: "10px 12px", background: tokens.colors.bgMuted, borderRadius: tokens.radius.md }}
              >
                <ComparisonBar row={row} allRows={allRows} active={isOpen} color={color} />
              </motion.div>

              {/* ── Divider ── */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                style={{ height: "1px", background: tokens.colors.borderDefault, marginBottom: "14px", transformOrigin: "left" }}
              />

              {/* ── Timeline ── */}
              <div style={{ marginBottom: "14px" }}>
                <TimelineChart points={timeline} active={isOpen} alertPct={alertPct} />
              </div>

              {/* ── Namespace cards ── */}
              <div style={{ marginBottom: "16px" }}>
                <NamespaceCards row={row} active={isOpen} color={color} />
              </div>

              {/* ── Footer CTAs ── */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
              >
                <motion.button
                  onClick={() => { onClose(); onDrillIn(); }}
                  whileHover={{ scale: 1.03, boxShadow: `0 4px 20px color-mix(in srgb, ${color} 35%, transparent)` }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    flex: 1, minWidth: "140px",
                    fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 600,
                    color: "var(--color-text-inverse)",
                    background: color,
                    border: "none", borderRadius: tokens.radius.full,
                    padding: "9px 18px", cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  }}
                >
                  Drill into Namespaces
                  <motion.span
                    animate={{ x: [0, 3, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  >→</motion.span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 500, color: tokens.colors.textSecondary, background: "transparent", border: `1px solid ${tokens.colors.borderDefault}`, borderRadius: tokens.radius.full, padding: "9px 16px", cursor: "pointer" }}
                >
                  Export CSV
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03, borderColor: tokens.colors.accentAmber } as never}
                  whileTap={{ scale: 0.97 }}
                  style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", fontWeight: 500, color: tokens.colors.textSecondary, background: "transparent", border: `1px solid ${tokens.colors.borderDefault}`, borderRadius: tokens.radius.full, padding: "9px 16px", cursor: "pointer" }}
                >
                  ⚠ Set Alert
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

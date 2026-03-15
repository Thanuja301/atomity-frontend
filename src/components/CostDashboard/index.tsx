import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { tokens } from "../../tokens";
import { useCloudMetrics, type DrillLevel, type ClusterRow } from "../../hooks/useCloudMetrics";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { useTimePeriodMultipliers } from "../../hooks/useTimePeriodMultipliers";
import { usePodCelebration } from "../../hooks/usePodCelebration";
import { FilterPill } from "./FilterPill";
import { DrillBreadcrumb } from "./DrillBreadcrumb";
import { DrillProgressTrail } from "./DrillProgressTrail";
import { CostBar } from "./CostBar";
import { CostTable } from "./CostTable";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { ErrorState } from "./ErrorState";
import { AmbientGlow } from "../AmbientGlow";
import { ClusterInfoModal } from "./ClusterInfoModal";
import { DataFlowBeam } from "../DataFlowBeam";

const TIME_PERIODS = ["Last 7 Days", "Last 30 Days", "Last 90 Days", "YTD"] as const;
type TimePeriod = typeof TIME_PERIODS[number];

const DRILL_ORDER: DrillLevel[] = ["cluster", "namespace", "pod"];
const GRID_LINES = [0, 1, 2, 3, 4];
type DrillDir = "in" | "out" | "none";

function buildBreadcrumb(level: DrillLevel, name: string | null): string {
  if (level === "cluster")   return "Cluster";
  if (level === "namespace") return name ? `${name} · Namespace` : "Namespace";
  return name ? `${name} · Pod` : "Pod";
}

export function CostDashboard() {
  const { data, isLoading, isError, refetch } = useCloudMetrics();
  const { ref, isVisible } = useScrollReveal(0.08);
  const { celebrate } = usePodCelebration();

  const [timePeriod, setTimePeriod] = useState<TimePeriod>("Last 30 Days");
  const [drillLevel, setDrillLevel] = useState<DrillLevel>("cluster");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drillDir,   setDrillDir]   = useState<DrillDir>("none");
  const [modalRow,   setModalRow]   = useState<import("../../hooks/useCloudMetrics").ClusterRow | null>(null);

  const multipliers = useTimePeriodMultipliers(timePeriod);

  const rows: ClusterRow[] = data?.[drillLevel] ?? [];
  const maxTotal = rows.reduce((acc, r) => {
    const t = r.metrics.cpu + r.metrics.ram + r.metrics.storage + r.metrics.network + r.metrics.gpu;
    return Math.max(acc, t);
  }, 0);

  const selectedRow = rows.find((r) => r.id === selectedId) ?? null;
  const breadcrumb  = buildBreadcrumb(drillLevel, selectedRow?.name ?? null);

  function handleBarClick(id: number, e?: React.MouseEvent) {
    const clickedRow = rows.find((r) => r.id === id);
    if (!clickedRow) return;
    // First click: select + open info modal
    if (selectedId !== id) {
      setSelectedId(id);
      setModalRow(clickedRow);
      return;
    }
    // Second click on same bar: close modal + drill in
    setModalRow(null);
    const nextIdx = DRILL_ORDER.indexOf(drillLevel) + 1;
    if (nextIdx < DRILL_ORDER.length) {
      const nextLevel = DRILL_ORDER[nextIdx];
      setDrillDir("in");
      setDrillLevel(nextLevel);
      setSelectedId(null);
      if (nextLevel === "pod") {
        setTimeout(() => celebrate(e?.clientX, e?.clientY), 120);
      }
    }
  }

  function handleDrillReset() {
    setDrillDir("out");
    setDrillLevel("cluster");
    setSelectedId(null);
    setModalRow(null);
  }

  const chartVariants = {
    enter:  (dir: DrillDir) => ({ opacity: 0, y: dir === "in" ?  28 : -28, scale: dir === "in" ? 0.96 : 1.04 }),
    center: { opacity: 1, y: 0, scale: 1 },
    exit:   (dir: DrillDir) => ({ opacity: 0, y: dir === "in" ? -28 :  28, scale: dir === "in" ? 1.04 : 0.96 }),
  };

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      aria-label="Cloud cost breakdown dashboard"
      style={{ width: "100%", containerType: "inline-size", containerName: "dashboard" }}
    >
      {/* ── Section header ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={isVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ marginBottom: tokens.spacing.xl, textAlign: "center" }}
      >
        <motion.p
          className="text-label"
          initial={{ opacity: 0, letterSpacing: "0.22em" }}
          animate={isVisible ? { opacity: 1, letterSpacing: "0.08em" } : {}}
          transition={{ duration: 0.75, delay: 0.05 }}
          style={{ marginBottom: tokens.spacing.sm }}
        >
          Cost Intelligence
        </motion.p>

        <h2 className="text-display" style={{ color: tokens.colors.textPrimary, overflow: "hidden" }}>
          {"Know where every".split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 18 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.3, delay: 0.06 + i * 0.016, ease: "easeOut" }}
              style={{ display: "inline-block", whiteSpace: ch === " " ? "pre" : "normal" }}
            >
              {ch}
            </motion.span>
          ))}
          <br />
          <motion.span
            initial={{ opacity: 0, scale: 0.82, y: 10 }}
            animate={isVisible ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.46, type: "spring", stiffness: 180, damping: 16 }}
            style={{ color: tokens.colors.accentGreen, display: "inline-block" }}
          >
            dollar goes.
          </motion.span>
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.52 }}
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "clamp(0.9rem, 1.5vw, 1.05rem)",
            color: tokens.colors.textSecondary,
            marginTop: tokens.spacing.md,
            maxWidth: "460px",
            marginInline: "auto",
            lineHeight: 1.65,
          }}
        >
          Drill from cluster to namespace to pod — every resource dimension, live.
        </motion.p>
      </motion.div>

      {/* ── Dashboard Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={isVisible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.72, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        style={{ position: "relative" }}
      >
        {/* Glow layer behind card */}
        <div
          style={{
            position: "absolute",
            inset: "-40px",
            borderRadius: "40px",
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <AmbientGlow />
        </div>

        {/* Card itself */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            background: tokens.colors.bgCard,
            border: `1px solid ${tokens.colors.borderDefault}`,
            borderRadius: tokens.radius.xl,
            overflow: "hidden",
            boxShadow: "0 4px 48px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)",
          }}
        >
          <DataFlowBeam trigger={drillLevel + timePeriod} />
          {isLoading && <LoadingSkeleton />}
          {isError   && <ErrorState onRetry={refetch} />}

          {data && !isLoading && !isError && (
            <div style={{ padding: "clamp(16px, 3vw, 28px)" }}>

              {/* Drill progress trail */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.18, duration: 0.4 }}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <DrillProgressTrail level={drillLevel} />
              </motion.div>

              {/* Toolbar */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: tokens.spacing.xl, flexWrap: "wrap" }}>
                {TIME_PERIODS.map((p, i) => (
                  <motion.div
                    key={p}
                    initial={{ opacity: 0, y: -8 }}
                    animate={isVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.1 + i * 0.055, duration: 0.3 }}
                  >
                    <FilterPill
                      label={p}
                      active={timePeriod === p}
                      onClick={() => setTimePeriod(p)}
                      groupId="time-pill"
                    />
                  </motion.div>
                ))}

                <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                  <AnimatePresence>
                    {drillLevel !== "cluster" && (
                      <motion.button
                        key="reset"
                        initial={{ opacity: 0, x: 14, scale: 0.88 }}
                        animate={{ opacity: 1, x: 0,  scale: 1    }}
                        exit={{   opacity: 0, x: 14, scale: 0.88  }}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{  scale: 0.95 }}
                        onClick={handleDrillReset}
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: "0.75rem",
                          color: tokens.colors.textMuted,
                          background: "transparent",
                          border: `1px solid ${tokens.colors.borderDefault}`,
                          borderRadius: tokens.radius.full,
                          padding: "5px 12px",
                          cursor: "pointer",
                        }}
                      >
                        ← Reset
                      </motion.button>
                    )}
                  </AnimatePresence>
                  <DrillBreadcrumb level={drillLevel} context={breadcrumb} />
                </div>
              </div>

              {/* Chart area */}
              <div style={{ position: "relative", marginBottom: tokens.spacing.lg }}>

                {/* Animated grid lines */}
                <div
                  aria-hidden="true"
                  style={{ position: "absolute", inset: 0, paddingBottom: "56px", display: "flex", flexDirection: "column", justifyContent: "space-between", pointerEvents: "none", zIndex: 0 }}
                >
                  {GRID_LINES.map((i) => (
                    <div key={i} style={{ position: "relative", height: "1px" }}>
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={isVisible ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={{ duration: 0.65, delay: 0.08 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                        style={{ position: "absolute", inset: 0, borderTop: `1px dashed ${tokens.colors.borderDefault}`, transformOrigin: "left center" }}
                      />
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
                        transition={{ delay: 0.25 + i * 0.09 }}
                        style={{ position: "absolute", right: "calc(100% + 6px)", top: "-8px", fontFamily: "var(--font-mono)", fontSize: "0.57rem", color: tokens.colors.textMuted, whiteSpace: "nowrap" }}
                      >
                        {maxTotal > 0
                          ? `$${Math.round((maxTotal * multipliers[0] * (GRID_LINES.length - 1 - i)) / (GRID_LINES.length - 1) / 1000)}k`
                          : ""}
                      </motion.span>
                    </div>
                  ))}
                </div>

                {/* Bar chart — period changes animate bars via key */}
                <AnimatePresence mode="wait" custom={drillDir}>
                  <motion.div
                    key={`${drillLevel}-${timePeriod}`}
                    custom={drillDir}
                    variants={chartVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                    role="group"
                    aria-label="Cost bars — use arrow keys to navigate"
                    onKeyDown={(e) => {
                      if (!rows.length) return;
                      const cur = rows.findIndex(r => r.id === selectedId);
                      if (e.key === "ArrowRight") {
                        const next = rows[(cur + 1) % rows.length];
                        setSelectedId(next.id);
                        e.preventDefault();
                      } else if (e.key === "ArrowLeft") {
                        const prev = rows[(cur - 1 + rows.length) % rows.length];
                        setSelectedId(prev.id);
                        e.preventDefault();
                      } else if (e.key === "Enter" && selectedId) {
                        handleBarClick(selectedId);
                        e.preventDefault();
                      }
                    }}
                    style={{ display: "flex", gap: "clamp(12px, 2.5vw, 24px)", padding: "0 8px 4px", paddingLeft: "34px", position: "relative", zIndex: 1 }}
                  >
                    {rows.map((row, i) => (
                      <CostBar
                        key={row.id}
                        row={row}
                        maxTotal={maxTotal}
                        isVisible={isVisible}
                        index={i}
                        totalBars={rows.length}
                        isSelected={selectedId === row.id}
                        periodMultiplier={multipliers[i] ?? 1}
                        onClick={() => handleBarClick(row.id)}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Drill hint */}
              <AnimatePresence>
                {selectedId && drillLevel !== "pod" && (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{   opacity: 0, height: 0     }}
                    style={{ overflow: "hidden", textAlign: "center", marginBottom: "8px" }}
                  >
                    <motion.p
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: tokens.colors.accentGreen, letterSpacing: "0.04em", paddingBlock: "4px" }}
                    >
                      {drillLevel === "namespace"
                        ? "↓ Click again to drill into pods — last level!"
                        : `↓ Click again to drill into ${selectedRow?.name}`}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Pod-level reached banner */}
              <AnimatePresence>
                {drillLevel === "pod" && (
                  <motion.div
                    key="pod-banner"
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0,  scale: 1    }}
                    exit={{   opacity: 0, y: -8               }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: tokens.colors.accentGreenDim,
                      border: `1px solid ${tokens.colors.borderAccent}`,
                      borderRadius: tokens.radius.md,
                      padding: "8px 16px",
                      marginBottom: "12px",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      color: tokens.colors.pillText,
                      letterSpacing: "0.04em",
                    }}
                  >
                    <motion.span
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      🎯
                    </motion.span>
                    Pod-level granularity unlocked — maximum visibility
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Table */}
              <AnimatePresence mode="wait" custom={drillDir}>
                <motion.div
                  key={`${drillLevel}-table`}
                  custom={drillDir}
                  initial={{ opacity: 0, y: drillDir === "in" ? 16 : -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{   opacity: 0, y: drillDir === "in" ? -16 : 16 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <CostTable rows={rows} isVisible={isVisible} selectedId={selectedId} onSelect={setSelectedId} timePeriod={timePeriod} />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
      {/* ── Cluster Info Modal ── */}
      <ClusterInfoModal
        row={modalRow}
        allRows={rows}
        onClose={() => { setModalRow(null); setSelectedId(null); }}
        onDrillIn={() => {
          if (!modalRow) return;
          const nextIdx = DRILL_ORDER.indexOf(drillLevel) + 1;
          if (nextIdx < DRILL_ORDER.length) {
            setDrillDir("in");
            setDrillLevel(DRILL_ORDER[nextIdx]);
            setSelectedId(null);
            setModalRow(null);
          }
        }}
        periodMultiplier={multipliers[rows.findIndex(r => r.id === modalRow?.id)] ?? 1}
      />
    </section>
  );
}

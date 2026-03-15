import { motion } from "framer-motion";
import { tokens } from "../../tokens";
import type { DrillLevel } from "../../hooks/useCloudMetrics";

type Props = { level: DrillLevel };

const STEPS: { id: DrillLevel; label: string }[] = [
  { id: "cluster",   label: "Cluster"   },
  { id: "namespace", label: "Namespace" },
  { id: "pod",       label: "Pod"       },
];

export function DrillProgressTrail({ level }: Props) {
  const activeIdx = STEPS.findIndex((s) => s.id === level);

  return (
    <div
      aria-label={`Drill level: ${level}`}
      style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}
    >
      {STEPS.map((step, i) => {
        const isDone   = i < activeIdx;
        const isActive = i === activeIdx;

        return (
          <div key={step.id} style={{ display: "flex", alignItems: "center" }}>
            {/* ── Node ── */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px" }}>
              <motion.div
                animate={{
                  background: isActive ? "var(--color-accent-green)"
                    : isDone   ? "color-mix(in srgb, var(--color-accent-green) 40%, transparent)"
                    : "var(--color-bg-muted)",
                  scale:     isActive ? 1.25 : 1,
                  boxShadow: isActive
                    ? "0 0 0 4px color-mix(in srgb, var(--color-accent-green) 22%, transparent)"
                    : "0 0 0 0px transparent",
                }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: "10px", height: "10px", borderRadius: "50%", flexShrink: 0,
                  border: `2px solid ${isActive || isDone ? "var(--color-accent-green)" : "var(--color-border-default)"}`,
                  transition: "border-color 0.3s ease",
                }}
              />
              <motion.span
                animate={{
                  color: isActive ? "var(--color-pill-text)" : "var(--color-text-muted)",
                  fontWeight: isActive ? 600 : 400,
                }}
                transition={{ duration: 0.25 }}
                style={{
                  fontFamily: "var(--font-mono)", fontSize: "0.6rem",
                  letterSpacing: "0.05em", textTransform: "uppercase", whiteSpace: "nowrap",
                }}
              >
                {step.label}
              </motion.span>
            </div>

            {/* ── Connector ── */}
            {i < STEPS.length - 1 && (
              <div
                style={{
                  position: "relative",
                  width: "clamp(32px, 6vw, 64px)",
                  height: "2px",
                  background: tokens.colors.borderDefault,
                  marginBottom: "16px",
                  overflow: "hidden",
                }}
              >
                {/* Fill bar — grows in on drill, shrinks on reset */}
                <motion.div
                  animate={{ scaleX: isDone ? 1 : 0 }}
                  initial={{ scaleX: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: "absolute", inset: 0,
                    background: "var(--color-accent-green)",
                    transformOrigin: "left center",
                  }}
                />
                {/* Traveling particle — only on the active segment */}
                {isActive && (
                  <motion.div
                    initial={{ left: "0%" }}
                    animate={{ left: ["0%", "100%"] }}
                    transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.4 }}
                    style={{
                      position: "absolute",
                      top: "-2px",
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: "var(--color-accent-green)",
                      boxShadow: "0 0 6px var(--color-accent-green)",
                      translateX: "-50%",
                    }}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

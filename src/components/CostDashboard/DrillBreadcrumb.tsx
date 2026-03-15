import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { tokens } from "../../tokens";
import type { DrillLevel } from "../../hooks/useCloudMetrics";

type Props = {
  level: DrillLevel;
  context: string;
};

const levelLabels: Record<DrillLevel, string> = {
  cluster:   "Cluster",
  namespace: "Namespace",
  pod:       "Pod",
};

export function DrillBreadcrumb({ level, context }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.875rem",
          fontWeight: 600,
          color: tokens.colors.pillText,
          background: tokens.colors.pillBg,
          border: `1.5px solid ${tokens.colors.borderAccent}`,
          borderRadius: tokens.radius.full,
          padding: "6px 16px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          transition: "all 0.18s ease",
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Ripple on context change */}
        <AnimatePresence mode="wait">
          <motion.span
            key={context}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ display: "inline-block" }}
          >
            {context || levelLabels[level]}
          </motion.span>
        </AnimatePresence>

        <motion.svg
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22 }}
          style={{ opacity: 0.6, flexShrink: 0 }}
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 4,  scale: 1    }}
            exit={{   opacity: 0, y: -8,  scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            role="tooltip"
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              background: tokens.colors.bgCard,
              border: `1.5px solid ${tokens.colors.borderAccent}`,
              borderRadius: tokens.radius.md,
              padding: "10px 14px",
              minWidth: "160px",
              boxShadow: "0 8px 28px rgba(0,0,0,0.10)",
              zIndex: 50,
            }}
          >
            <p style={{ fontFamily: "var(--font-body)", fontSize: "0.68rem", color: tokens.colors.textMuted, marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>
              Aggregated by:
            </p>
            <motion.p
              key={level}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.18 }}
              style={{ fontFamily: "var(--font-display)", fontSize: "1rem", fontWeight: 700, color: tokens.colors.pillText, letterSpacing: "-0.02em" }}
            >
              {levelLabels[level]}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { motion } from "framer-motion";
import { tokens } from "../../tokens";

type Props = { onRetry: () => void };

export function ErrorState({ onRetry }: Props) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: tokens.spacing.md,
        padding: tokens.spacing["2xl"],
        textAlign: "center",
      }}
    >
      {/* Shake-in warning icon */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 18 }}
        whileHover={{
          rotate: [-4, 4, -4, 0],
          transition: { duration: 0.4 },
        }}
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          background: `color-mix(in srgb, var(--color-accent-red) 12%, transparent)`,
          border: `1.5px solid color-mix(in srgb, var(--color-accent-red) 35%, transparent)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.4rem",
        }}
      >
        ⚠
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.9rem",
          color: tokens.colors.textSecondary,
        }}
      >
        Failed to load cost data
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.28 }}
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.68rem",
          color: tokens.colors.textMuted,
          letterSpacing: "0.04em",
          maxWidth: "220px",
        }}
      >
        Check your connection and try again
      </motion.p>

      <motion.button
        onClick={onRetry}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ scale: 1.05, boxShadow: "0 4px 20px color-mix(in srgb, var(--color-accent-green) 30%, transparent)" }}
        whileTap={{ scale: 0.96 }}
        style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: tokens.colors.pillText,
          background: tokens.colors.pillBg,
          border: `1.5px solid ${tokens.colors.borderAccent}`,
          borderRadius: tokens.radius.full,
          padding: "9px 24px",
          cursor: "pointer",
        }}
      >
        ↻ Retry
      </motion.button>
    </motion.div>
  );
}

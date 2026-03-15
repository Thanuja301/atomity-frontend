import { motion } from "framer-motion";
import { tokens } from "../../tokens";

type Props = {
  label: string;
  active?: boolean;
  onClick?: () => void;
  groupId?: string; // shared layoutId group for sliding pill
};

export function FilterPill({ label, active = false, onClick, groupId = "filter-pill" }: Props) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        position: "relative",
        fontFamily: "var(--font-body)",
        fontSize: "0.8125rem",
        fontWeight: active ? 600 : 400,
        color: active ? tokens.colors.pillText : tokens.colors.textSecondary,
        background: "transparent",
        border: `1.5px solid ${active ? tokens.colors.borderAccent : tokens.colors.borderDefault}`,
        borderRadius: tokens.radius.full,
        padding: "6px 14px",
        cursor: "pointer",
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        transition: "color 0.18s ease, border-color 0.18s ease, font-weight 0.18s ease",
        overflow: "hidden",
      }}
    >
      {/* Sliding background pill via layoutId */}
      {active && (
        <motion.span
          layoutId={groupId}
          initial={false}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          style={{
            position: "absolute",
            inset: 0,
            background: tokens.colors.pillBg,
            borderRadius: "inherit",
            zIndex: 0,
          }}
        />
      )}
      <span style={{ position: "relative", zIndex: 1 }}>{label}</span>
    </button>
  );
}

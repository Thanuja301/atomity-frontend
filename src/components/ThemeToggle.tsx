import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { tokens } from "../tokens";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <motion.button
      onClick={() => setDark((d) => !d)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      style={{
        background: tokens.colors.bgMuted,
        border: `1px solid ${tokens.colors.borderDefault}`,
        borderRadius: tokens.radius.full,
        padding: "7px 14px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontFamily: "var(--font-body)",
        fontSize: "0.8rem",
        color: tokens.colors.textSecondary,
        transition: "background 0.2s ease, border-color 0.2s ease",
      }}
    >
      {/* Icon flips with rotation */}
      <motion.span
        key={dark ? "sun" : "moon"}
        initial={{ scale: 0.5, rotate: -90, opacity: 0 }}
        animate={{ scale: 1,   rotate: 0,   opacity: 1 }}
        exit={{    scale: 0.5, rotate:  90, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{ fontSize: "0.95rem", lineHeight: 1, display: "block" }}
      >
        {dark ? "☀️" : "🌙"}
      </motion.span>
      <motion.span
        key={dark ? "light-label" : "dark-label"}
        initial={{ opacity: 0, x: -4 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2, delay: 0.05 }}
      >
        {dark ? "Light" : "Dark"}
      </motion.span>
    </motion.button>
  );
}

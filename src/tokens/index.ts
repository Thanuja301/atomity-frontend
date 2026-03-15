// Design tokens — all colors reference CSS variables defined in global.css
// Never use raw hex values in components; always use these tokens.

export const tokens = {
  colors: {
    bgPage:           "var(--color-bg-page)",
    bgCard:           "var(--color-bg-card)",
    bgCardHover:      "var(--color-bg-card-hover)",
    bgMuted:          "var(--color-bg-muted)",

    textPrimary:      "var(--color-text-primary)",
    textSecondary:    "var(--color-text-secondary)",
    textMuted:        "var(--color-text-muted)",
    textInverse:      "var(--color-text-inverse)",

    accentGreen:      "var(--color-accent-green)",
    accentGreenLight: "var(--color-accent-green-light)",
    accentGreenDim:   "var(--color-accent-green-dim)",
    accentAmber:      "var(--color-accent-amber)",
    accentRed:        "var(--color-accent-red)",

    borderDefault:    "var(--color-border-default)",
    borderAccent:     "var(--color-border-accent)",

    pillBg:           "var(--color-pill-bg)",
    pillText:         "var(--color-pill-text)",
  },
  spacing: {
    xs:    "4px",
    sm:    "8px",
    md:    "16px",
    lg:    "24px",
    xl:    "32px",
    "2xl": "48px",
    "3xl": "64px",
  },
  radius: {
    sm:   "6px",
    md:   "10px",
    lg:   "16px",
    xl:   "20px",
    full: "9999px",
  },
} as const;

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { tokens } from "../tokens";

const BASE_ITEMS = [
  { label: "aws-prod-cluster",   value: 12430, delta: +2.1  },
  { label: "gcp-ml-namespace",   value: 8901,  delta: -0.8  },
  { label: "azure-api-pod",      value: 3204,  delta: +5.3  },
  { label: "aws-staging",        value: 1887,  delta: -1.2  },
  { label: "gcp-data-pipeline",  value: 6550,  delta: +0.4  },
  { label: "on-prem-db",         value: 2310,  delta: +1.9  },
  { label: "azure-cdn",          value: 980,   delta: -3.1  },
  { label: "aws-lambda-cluster", value: 4122,  delta: +0.7  },
];

type TickerItem = typeof BASE_ITEMS[0] & { flashing?: boolean };

function TickerCell({ item }: { item: TickerItem }) {
  const up = item.delta >= 0;
  const color = up ? tokens.colors.accentGreen : tokens.colors.accentRed;
  return (
    <motion.div
      aria-hidden="true"
      animate={item.flashing
        ? { backgroundColor: ["transparent", "color-mix(in srgb, var(--color-accent-green) 10%, transparent)", "transparent"] }
        : {}}
      transition={{ duration: 0.6 }}
      style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "0 24px", whiteSpace: "nowrap", flexShrink: 0, borderRadius: "4px" }}
    >
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: tokens.colors.textMuted, letterSpacing: "0.04em" }}>{item.label}</span>
      <motion.span
        key={item.value}
        initial={{ opacity: 0.5, y: up ? 4 : -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 600, color: tokens.colors.textPrimary }}
      >
        ${item.value.toLocaleString()}
      </motion.span>
      <motion.span
        key={item.delta}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 500, color }}
      >
        {up ? "▲" : "▼"} {Math.abs(item.delta).toFixed(1)}%
      </motion.span>
      <span aria-hidden="true" style={{ width: "3px", height: "3px", borderRadius: "50%", background: tokens.colors.borderDefault, flexShrink: 0 }} />
    </motion.div>
  );
}

export function FloatingTicker() {
  const [items, setItems] = useState<TickerItem[]>(BASE_ITEMS);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef  = useRef<Animation | null>(null);

  // Use the Web Animations API for reliable infinite scroll + pause
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = trackRef.current;
    if (!el) return;

    const anim = el.animate(
      [{ transform: "translateX(0%)" }, { transform: "translateX(-50%)" }],
      { duration: 28000, iterations: Infinity, easing: "linear" }
    );
    animRef.current = anim;
    return () => anim.cancel();
  }, []);

  useEffect(() => {
    if (!animRef.current) return;
    if (paused) animRef.current.pause();
    else        animRef.current.play();
  }, [paused]);

  // Nudge a random item every 3s
  useEffect(() => {
    const id = setInterval(() => {
      setItems(prev => prev.map((item, i) => {
        if (i !== Math.floor(Math.random() * prev.length)) return { ...item, flashing: false };
        const nudge = (Math.random() - 0.48) * 200;
        return { ...item, value: Math.max(100, item.value + Math.round(nudge)), delta: parseFloat((item.delta + (Math.random() - 0.5) * 0.8).toFixed(1)), flashing: true };
      }));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const doubled = [...items, ...items];

  return (
    <div
      role="marquee"
      aria-label="Live cloud cost ticker"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ width: "100%", overflow: "hidden", borderTop: `1px solid ${tokens.colors.borderDefault}`, borderBottom: `1px solid ${tokens.colors.borderDefault}`, background: tokens.colors.bgCard, position: "relative", zIndex: 1 }}
    >
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "80px", background: `linear-gradient(to right, var(--color-bg-card), transparent)`, zIndex: 2, pointerEvents: "none" }} />
      <div aria-hidden="true" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "80px", background: `linear-gradient(to left, var(--color-bg-card), transparent)`, zIndex: 2, pointerEvents: "none" }} />

      {paused && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ position: "absolute", right: "90px", top: "50%", transform: "translateY(-50%)", zIndex: 10, fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: tokens.colors.textMuted, letterSpacing: "0.08em", textTransform: "uppercase", background: tokens.colors.bgCard, padding: "2px 8px", borderRadius: tokens.radius.full, border: `1px solid ${tokens.colors.borderDefault}` }}
        >
          paused
        </motion.div>
      )}

      <div
        ref={trackRef}
        style={{ display: "flex", alignItems: "center", height: "38px", width: "max-content" }}
      >
        {doubled.map((item, i) => <TickerCell key={`${i}-${item.label}`} item={item} />)}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { tokens } from "../tokens";

export function LiveClock() {
  const [time, setTime]   = useState(() => new Date());
  const prevSecRef        = useRef(-1);

  useEffect(() => {
    // Align to next full second boundary
    const start = setTimeout(() => {
      setTime(new Date());
      const id = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(id);
    }, 1000 - (Date.now() % 1000));
    return () => clearTimeout(start);
  }, []);

  const h = String(time.getUTCHours()).padStart(2, "0");
  const m = String(time.getUTCMinutes()).padStart(2, "0");
  const s = String(time.getUTCSeconds()).padStart(2, "0");
  const secNum = time.getUTCSeconds();
  prevSecRef.current = secNum;

  return (
    <div
      aria-label={`Current UTC time: ${h}:${m}:${s}`}
      title="UTC"
      style={{
        display: "flex", alignItems: "center", gap: "5px",
        fontFamily: "var(--font-mono)", fontSize: "0.68rem",
        color: tokens.colors.textMuted, letterSpacing: "0.04em",
        userSelect: "none",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: "5px", height: "5px", borderRadius: "50%",
          background: tokens.colors.accentGreen, display: "inline-block",
          animation: "livePulse 1.8s ease-in-out infinite", flexShrink: 0,
        }}
      />
      <span>{h}:{m}:</span>
      <span style={{ display: "inline-block", width: "1.6ch", overflow: "hidden", position: "relative", height: "1.2em" }}>
        <AnimatePresence mode="wait">
          <motion.span
            key={s}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%",   opacity: 1 }}
            exit={{    y: "-100%",opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            {s}
          </motion.span>
        </AnimatePresence>
      </span>
      <span style={{ fontSize: "0.52rem", opacity: 0.5 }}>UTC</span>
    </div>
  );
}

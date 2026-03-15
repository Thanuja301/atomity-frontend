import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";
import { tokens } from "../tokens";
import { useCountUp } from "../hooks/useCountUp";
import { useTypewriter } from "../hooks/useTypewriter";

const ROTATING_WORDS = ["Cluster", "Namespace", "Node", "Pod", "Region", "Service"];

// Stat definitions — numericVal drives the count-up, display adds prefix/suffix
const STATS = [
  { numericVal: 34,   display: (n: number) => `${n}%`,   label: "avg cost reduction"  },
  { numericVal: 2400, display: (n: number) => `$${(n/1000).toFixed(1)}M`, label: "tracked monthly" },
  { numericVal: 999,  display: (n: number) => `${(n/10).toFixed(1)}%`, label: "visibility coverage" },
];

function StatCard({ numericVal, display, label, delay }: typeof STATS[0] & { delay: number }) {
  const [active, setActive] = useState(false);
  const counted = useCountUp(numericVal, 1400, active);

  useEffect(() => {
    const t = setTimeout(() => setActive(true), delay * 1000);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0,  scale: 1   }}
      transition={{ delay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="stat-card"
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      style={{
        textAlign: "center",
        padding: "16px 20px",
        borderRadius: tokens.radius.lg,
        border: `1px solid ${tokens.colors.borderDefault}`,
        background: tokens.colors.bgCard,
        boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
        minWidth: "120px",
        cursor: "default",
        transition: "box-shadow 0.2s ease",
      }}
      onHoverStart={() => {}}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(1.4rem, 3vw, 1.9rem)",
          fontWeight: 800,
          color: tokens.colors.accentGreen,
          letterSpacing: "-0.03em",
          lineHeight: 1.1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {display(counted)}
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.63rem",
          color: tokens.colors.textMuted,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          marginTop: "5px",
        }}
      >
        {label}
      </div>
    </motion.div>
  );
}

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const { displayed: typedBadge, done: typeDone } = useTypewriter("Infrastructure Intelligence", 42, 300);

  // Subtle mouse-parallax tilt on headline card
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(useSpring(mouseY, { stiffness: 80, damping: 20 }), [-300, 300], [4, -4]);
  const rotateY = useTransform(useSpring(mouseX, { stiffness: 80, damping: 20 }), [-300, 300], [-4, 4]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = heroRef.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left - rect.width / 2);
      mouseY.set(e.clientY - rect.top  - rect.height / 2);
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((i) => (i + 1) % ROTATING_WORDS.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Hero"
      style={{
        textAlign: "center",
        padding: "clamp(48px, 8vw, 96px) clamp(16px, 5vw, 32px) clamp(32px, 5vw, 48px)",
        position: "relative",
        zIndex: 1,
        perspective: "800px",
      }}
    >
      {/* Live badge */}
      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.9 }}
        animate={{ opacity: 1,  y: 0,   scale: 1   }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "7px",
          background: tokens.colors.accentGreenDim,
          border: `1px solid ${tokens.colors.borderAccent}`,
          borderRadius: tokens.radius.full,
          padding: "5px 14px",
          marginBottom: "28px",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "50%",
            background: tokens.colors.accentGreen,
            display: "inline-block",
            animation: "livePulse 1.8s ease-in-out infinite",
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            fontWeight: 500,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: tokens.colors.pillText,
          }}
        >
          {typedBadge}{!typeDone && <span style={{ borderRight: "2px solid var(--color-accent-green)", marginLeft: "1px", animation: "livePulse 0.7s ease-in-out infinite" }}>&#8203;</span>}
        </span>
      </motion.div>

      {/* Headline with parallax tilt + morphing word */}
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <motion.h1
          className="text-display"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1,  y: 0  }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: "18px", position: "relative" }}
        >
          Know the cost of every{" "}
          <br />
          <span
            style={{
              display: "inline-block",
              position: "relative",
              minWidth: "clamp(160px, 20vw, 260px)",
              verticalAlign: "bottom",
            }}
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={wordIdx}
                initial={{ y: 36, opacity: 0, filter: "blur(10px)" }}
                animate={{ y: 0,  opacity: 1, filter: "blur(0px)"  }}
                exit={{   y: -36, opacity: 0, filter: "blur(10px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ display: "inline-block", color: tokens.colors.accentGreen }}
              >
                {ROTATING_WORDS[wordIdx]}
              </motion.span>
            </AnimatePresence>

            {/* Underline that stretches to word width */}
            <motion.span
              aria-hidden="true"
              layoutId="hero-underline"
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              style={{
                position: "absolute",
                bottom: "-5px",
                left: "0",
                right: "0",
                height: "3px",
                borderRadius: "2px",
                background: `linear-gradient(90deg, ${tokens.colors.accentGreen}, color-mix(in srgb, var(--color-accent-green) 30%, transparent))`,
              }}
            />
          </span>
          .
        </motion.h1>
      </motion.div>

      {/* Subtext */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1,  y: 0  }}
        transition={{ duration: 0.5, delay: 0.24 }}
        style={{
          fontFamily: "var(--font-body)",
          fontSize: "clamp(0.95rem, 1.5vw, 1.08rem)",
          color: tokens.colors.textSecondary,
          maxWidth: "460px",
          marginInline: "auto",
          lineHeight: 1.68,
          marginBottom: "40px",
        }}
      >
        Drill from cluster to namespace to individual pod. See your cloud spend decomposed across every resource dimension — in real time.
      </motion.p>

      {/* Stat cards with count-up */}
      <div
        style={{
          display: "flex",
          gap: "clamp(10px, 2.5vw, 20px)",
          justifyContent: "center",
          flexWrap: "wrap",
          marginBottom: "44px",
        }}
      >
        {STATS.map((s, i) => (
          <StatCard key={s.label} {...s} delay={0.38 + i * 0.12} />
        ))}
      </div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.7 }}
        aria-hidden="true"
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "7px" }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.6rem",
            color: tokens.colors.textMuted,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          scroll to explore
        </span>
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width: "22px",
            height: "34px",
            border: `1.5px solid ${tokens.colors.borderDefault}`,
            borderRadius: "11px",
            display: "flex",
            justifyContent: "center",
            paddingTop: "5px",
          }}
        >
          <motion.div
            animate={{ y: [0, 9, 0], opacity: [1, 0.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              width: "4px",
              height: "7px",
              borderRadius: "2px",
              background: tokens.colors.accentGreen,
            }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

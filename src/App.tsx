import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { motion, useScroll, useTransform, useSpring, useMotionTemplate } from "framer-motion";
import { useRef } from "react";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { MagneticCursor } from "./components/MagneticCursor";
import { HeroSection } from "./components/HeroSection";
import { FloatingTicker } from "./components/FloatingTicker";
import { CostDashboard } from "./components/CostDashboard";
import { ThemeToggle } from "./components/ThemeToggle";
import { CardTilt } from "./components/CardTilt";
import { ScanlineOverlay } from "./components/ScanlineOverlay";
import { SectionDivider } from "./components/SectionDivider";
import { LiveClock } from "./components/LiveClock";
import { tokens } from "./tokens";
import "./global.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, gcTime: 10 * 60 * 1000 },
  },
});

// Nav links with animated underline on hover
function NavLink({ label, delay }: { label: string; delay: number }) {
  return (
    <motion.a
      href="#"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      style={{
        fontFamily: "var(--font-body)",
        fontSize: "0.875rem",
        color: tokens.colors.textMuted,
        textDecoration: "none",
        display: "none",
        position: "relative",
        paddingBottom: "2px",
      }}
      className="nav-link"
      whileHover={{ color: "var(--color-text-primary)" } as never}
    >
      {label}
      {/* Hover underline */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileHover={{ scaleX: 1 }}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "1.5px",
          background: tokens.colors.accentGreen,
          borderRadius: "1px",
          transformOrigin: "left center",
          display: "block",
        }}
      />
    </motion.a>
  );
}

function AnimatedFooter() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  const LINKS = ["Privacy", "Terms", "Status", "Docs", "GitHub"];

  return (
    <motion.footer
      ref={ref}
      style={{ y, opacity }}
      aria-label="Site footer"
    >
      {/* Divider with grow animation */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        style={{
          height: "1px",
          background: `linear-gradient(90deg, transparent, ${tokens.colors.borderDefault}, transparent)`,
          transformOrigin: "center",
        }}
      />

      <div
        style={{
          padding: "28px clamp(16px, 5vw, 64px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div
            aria-hidden="true"
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "5px",
              background: tokens.colors.accentGreen,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="7" width="3" height="6" rx="1" fill="white" />
              <rect x="5.5" y="4" width="3" height="9" rx="1" fill="white" />
              <rect x="10" y="1" width="3" height="12" rx="1" fill="white" />
            </svg>
          </div>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              color: tokens.colors.textMuted,
              letterSpacing: "0.04em",
            }}
          >
            © 2025 Atomity
          </span>
        </div>

        {/* Footer links — stagger in */}
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
          {LINKS.map((link, i) => (
            <motion.a
              key={link}
              href="#"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              whileHover={{ color: "var(--color-accent-green)" } as never}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                color: tokens.colors.textMuted,
                textDecoration: "none",
                letterSpacing: "0.04em",
                transition: "color 0.15s ease",
              }}
            >
              {link}
            </motion.a>
          ))}
        </div>
      </div>
    </motion.footer>
  );
}

function Page() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  // Nav shrinks + darkens on scroll — reactive via useMotionTemplate
  const navHeight      = useTransform(scrollY, [0, 80], [64, 52]);
  const navBgOpacity   = useTransform(scrollY, [0, 60], [82, 96]); // percentage for color-mix
  const navBorderOpacity = useTransform(scrollY, [0, 60], [0, 1]);
  const navBg          = useMotionTemplate`color-mix(in srgb, var(--color-bg-page) ${navBgOpacity}%, transparent)`;
  const navBorderColor = useMotionTemplate`color-mix(in srgb, var(--color-border-default) ${navBorderOpacity}%, transparent)`;

  // Scroll progress bar at top
  const { scrollYProgress } = useScroll({ container: containerRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        background: tokens.colors.bgPage,
        transition: "background 0.35s ease",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Canvas background */}
      <AnimatedBackground />
      {/* Custom cursor */}
      <MagneticCursor />
      {/* Scanline overlay */}
      <ScanlineOverlay />

      {/* ── Scroll progress bar ── */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: tokens.colors.accentGreen,
          scaleX,
          transformOrigin: "left center",
          zIndex: 200,
          boxShadow: "0 0 8px var(--color-accent-green)",
        }}
      />

      {/* ── Nav ── */}
      <motion.header
        role="banner"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 clamp(16px, 5vw, 64px)",
          height: navHeight,
          background: navBg,
          backdropFilter: "blur(18px)",
          borderBottom: "1px solid transparent",
          borderColor: navBorderColor,
        }}
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ display: "flex", alignItems: "center", gap: "9px" }}
        >
          <motion.div
            whileHover={{ rotate: [0, -10, 10, -4, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
            aria-hidden="true"
            className="logo-mark"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: tokens.colors.accentGreen,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 0 0 0 var(--color-accent-green)",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
              <rect x="1"   y="7"  width="3" height="6" rx="1" fill="white" />
              <rect x="5.5" y="4"  width="3" height="9" rx="1" fill="white" />
              <rect x="10"  y="1"  width="3" height="12" rx="1" fill="white" />
            </svg>
          </motion.div>
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.05rem",
              color: tokens.colors.textPrimary,
              letterSpacing: "-0.035em",
            }}
          >
            atomity
          </motion.span>
        </motion.div>

        {/* Nav items */}
        <nav aria-label="Primary navigation" style={{ display: "flex", alignItems: "center", gap: "28px" }}>
          {["Platform", "Pricing", "Docs"].map((item, i) => (
            <NavLink key={item} label={item} delay={0.12 + i * 0.07} />
          ))}
          <LiveClock />
          <ThemeToggle />
        </nav>
      </motion.header>

      {/* ── Hero ── */}
      <div style={{ position: "relative", zIndex: 1 }}>
        <HeroSection />
      </div>

      {/* ── Divider + Ticker ── */}
      <SectionDivider />
      <div style={{ position: "relative", zIndex: 1 }}>
        <FloatingTicker />
      </div>
      <SectionDivider flip />

      {/* ── Dashboard ── */}
      <main
        id="main-content"
        style={{
          maxWidth: "940px",
          marginInline: "auto",
          padding: "clamp(36px, 5vw, 60px) clamp(16px, 5vw, 32px)",
          position: "relative",
          zIndex: 1,
        }}
      >
        <CardTilt intensity={1.8} style={{ borderRadius: "22px" }}>
          <CostDashboard />
        </CardTilt>
      </main>

      {/* ── Footer ── */}
      <AnimatedFooter />

    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Page />
    </QueryClientProvider>
  );
}

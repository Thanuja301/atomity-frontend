import { useEffect, useRef } from "react";

/**
 * An ultra-subtle scanline overlay — a single slow-moving horizontal gradient
 * band that drifts down the page giving a faint CRT/holographic depth effect.
 * Invisible on light mode, barely visible on dark mode.
 */
export function ScanlineOverlay() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let y = -40;

    function tick() {
      y += 0.4;
      if (y > window.innerHeight + 40) y = -40;
      el!.style.transform = `translateY(${y}px)`;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 5,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        ref={ref}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: "40px",
          background: "linear-gradient(180deg, transparent 0%, rgba(61,219,127,0.018) 40%, transparent 100%)",
          willChange: "transform",
        }}
      />
    </div>
  );
}

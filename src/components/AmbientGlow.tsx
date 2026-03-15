import { useEffect, useRef } from "react";

export function AmbientGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && ref.current) {
      ref.current.style.display = "none";
    }
  }, []);

  return (
    <>
      <div ref={ref} aria-hidden="true" style={{ position: "absolute", inset: "-60px", zIndex: 0, pointerEvents: "none", overflow: "hidden", borderRadius: "inherit" }}>
        {/* Blob 1 */}
        <div style={{
          position: "absolute", width: "55%", paddingBottom: "55%", borderRadius: "50%",
          background: "radial-gradient(circle, color-mix(in srgb, var(--color-accent-green) 16%, transparent) 0%, transparent 70%)",
          top: "-10%", left: "-5%",
          animation: "glowDrift1 12s ease-in-out infinite",
          filter: "blur(40px)",
          opacity: "var(--glow-opacity, 0.9)",
        }} />
        {/* Blob 2 */}
        <div style={{
          position: "absolute", width: "45%", paddingBottom: "45%", borderRadius: "50%",
          background: "radial-gradient(circle, color-mix(in srgb, var(--color-accent-green) 10%, transparent) 0%, transparent 70%)",
          bottom: "-15%", right: "-5%",
          animation: "glowDrift2 16s ease-in-out infinite",
          filter: "blur(50px)",
          opacity: "var(--glow-opacity, 0.9)",
        }} />
      </div>

      <style>{`
        :root    { --glow-opacity: 0.7; }
        [data-theme="dark"] { --glow-opacity: 1.0; }

        @keyframes glowDrift1 {
          0%,100% { transform: translate(0,   0)   scale(1);    }
          33%     { transform: translate(6%,  8%)  scale(1.08); }
          66%     { transform: translate(-4%, 5%)  scale(0.95); }
        }
        @keyframes glowDrift2 {
          0%,100% { transform: translate(0,    0)   scale(1);   }
          40%     { transform: translate(-8%, -6%) scale(1.1);  }
          70%     { transform: translate(5%,  -3%) scale(0.92); }
        }
      `}</style>
    </>
  );
}

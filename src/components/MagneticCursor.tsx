import { useEffect, useRef } from "react";

export function MagneticCursor() {
  const outerRef  = useRef<HTMLDivElement>(null);
  const innerRef  = useRef<HTMLDivElement>(null);
  const pos       = useRef({ x: -200, y: -200 });
  const lerpPos   = useRef({ x: -200, y: -200 });
  const frameRef  = useRef(0);
  const isHover   = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    // Hide native cursor on desktop
    document.documentElement.style.cursor = "none";

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (innerRef.current) {
        innerRef.current.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
      }
    };

    const onDown = () => {
      // Click burst — shrink then snap back
      if (innerRef.current) {
        innerRef.current.style.transform += " scale(0.4)";
        innerRef.current.style.opacity = "1";
      }
      if (outerRef.current) {
        outerRef.current.style.transform = outerRef.current.style.transform + " scale(0.6)";
        outerRef.current.style.opacity = "0.9";
      }
    };
    const onUp = () => {
      if (innerRef.current) innerRef.current.style.opacity = "0.9";
      if (outerRef.current) outerRef.current.style.opacity = isHover.current ? "0.6" : "0.35";
    };

    const onEnter = () => {
      isHover.current = true;
      if (outerRef.current) {
        outerRef.current.style.width   = "48px";
        outerRef.current.style.height  = "48px";
        outerRef.current.style.opacity = "0.55";
      }
      document.documentElement.style.cursor = "none";
    };
    const onLeave = () => {
      isHover.current = false;
      if (outerRef.current) {
        outerRef.current.style.width   = "32px";
        outerRef.current.style.height  = "32px";
        outerRef.current.style.opacity = "0.35";
      }
    };

    function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
    function loop() {
      lerpPos.current.x = lerp(lerpPos.current.x, pos.current.x, 0.1);
      lerpPos.current.y = lerp(lerpPos.current.y, pos.current.y, 0.1);
      if (outerRef.current) {
        const w = parseFloat(outerRef.current.style.width || "32");
        outerRef.current.style.transform =
          `translate(${lerpPos.current.x - w / 2}px, ${lerpPos.current.y - w / 2}px)`;
      }
      frameRef.current = requestAnimationFrame(loop);
    }
    frameRef.current = requestAnimationFrame(loop);

    function bindInteractives() {
      document.querySelectorAll("button, a, [role=button], input, [tabindex]").forEach(el => {
        el.addEventListener("mouseenter", onEnter);
        el.addEventListener("mouseleave", onLeave);
      });
    }
    bindInteractives();
    const obs = new MutationObserver(bindInteractives);
    obs.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("mousemove",  onMove);
    window.addEventListener("mousedown",  onDown);
    window.addEventListener("mouseup",    onUp);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup",   onUp);
      document.documentElement.style.cursor = "";
      obs.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={outerRef}
        aria-hidden="true"
        style={{
          position:     "fixed",
          top: 0, left: 0,
          width:        "32px",
          height:       "32px",
          borderRadius: "50%",
          border:       "1.5px solid var(--color-accent-green)",
          pointerEvents:"none",
          zIndex:       9998,
          opacity:      0.35,
          transition:   "width 0.22s ease, height 0.22s ease, opacity 0.22s ease",
          willChange:   "transform",
        }}
      />
      <div
        ref={innerRef}
        aria-hidden="true"
        style={{
          position:     "fixed",
          top: 0, left: 0,
          width:        "8px",
          height:       "8px",
          borderRadius: "50%",
          background:   "var(--color-accent-green)",
          pointerEvents:"none",
          zIndex:       9999,
          opacity:      0.9,
          transition:   "transform 0.08s ease, opacity 0.15s ease",
          willChange:   "transform",
        }}
      />
    </>
  );
}

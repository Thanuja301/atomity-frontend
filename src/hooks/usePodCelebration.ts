import { useEffect, useRef } from "react";

type Piece = {
  x: number; y: number;
  vx: number; vy: number;
  rot: number; rotV: number;
  life: number;
  size: number;
  color: string;
  shape: "rect" | "circle";
};

// Pull accent colors from CSS vars at runtime so they respect dark mode
function getConfettiColors(): string[] {
  const style = getComputedStyle(document.documentElement);
  const green = style.getPropertyValue("--color-accent-green").trim() || "#3DDB7F";
  const light = style.getPropertyValue("--color-accent-green-light").trim() || "#A8F5C8";
  return [green, light, "#FFFFFF", green, light, "#FFFFFF"];
}

export function usePodCelebration() {
  const canvasRef  = useRef<HTMLCanvasElement | null>(null);
  const piecesRef  = useRef<Piece[]>([]);
  const frameRef   = useRef(0);
  const runningRef = useRef(false);

  function ensureCanvas() {
    if (canvasRef.current) return canvasRef.current;
    const c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990;";
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    canvasRef.current = c;
    return c;
  }

  function celebrate(originX?: number, originY?: number) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = ensureCanvas();
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const cx = originX ?? window.innerWidth  / 2;
    const cy = originY ?? window.innerHeight / 2;
    const COUNT = 60;

    for (let i = 0; i < COUNT; i++) {
      const angle = (Math.PI * 2 * i) / COUNT + Math.random() * 0.4;
      const speed = 4 + Math.random() * 8;
      piecesRef.current.push({
        x: cx, y: cy,
        vx:   Math.cos(angle) * speed,
        vy:   Math.sin(angle) * speed - 6, // upward bias
        rot:  Math.random() * 360,
        rotV: (Math.random() - 0.5) * 12,
        life: 1,
        size: 5 + Math.random() * 7,
        color: getConfettiColors()[Math.floor(Math.random() * 6)],
        shape: Math.random() > 0.5 ? "rect" : "circle",
      });
    }

    if (runningRef.current) return;
    runningRef.current = true;

    function tick() {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      piecesRef.current = piecesRef.current.filter((p) => p.life > 0);

      for (const p of piecesRef.current) {
        p.x    += p.vx;
        p.y    += p.vy;
        p.vy   += 0.28; // gravity
        p.vx   *= 0.98;
        p.rotV *= 0.98;
        p.rot  += p.rotV;
        p.life -= 0.018;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }

      if (piecesRef.current.length > 0) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        runningRef.current = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAnimationFrame(frameRef.current);
      canvasRef.current?.remove();
    };
  }, []);

  return { celebrate };
}

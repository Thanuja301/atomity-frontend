import { useCallback, useRef } from "react";

type Particle = {
  x: number; y: number;
  vx: number; vy: number;
  life: number; // 1 → 0
  size: number;
  color: string;
};

const COLORS = [
  "rgba(61,219,127,1)",
  "rgba(168,245,200,1)",
  "rgba(61,219,127,0.7)",
  "rgba(255,255,255,0.9)",
];

export function useParticleBurst() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameRef = useRef<number>(0);
  const runningRef = useRef(false);

  const ensureCanvas = useCallback(() => {
    if (canvasRef.current) return canvasRef.current;
    const c = document.createElement("canvas");
    c.style.cssText = `
      position:fixed;inset:0;width:100vw;height:100vh;
      pointer-events:none;z-index:9999;
    `;
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    canvasRef.current = c;
    return c;
  }, []);

  const burst = useCallback((clientX: number, clientY: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = ensureCanvas();
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const COUNT = 22;
    for (let i = 0; i < COUNT; i++) {
      const angle = (Math.PI * 2 * i) / COUNT + (Math.random() - 0.5) * 0.5;
      const speed = 2.5 + Math.random() * 4.5;
      particlesRef.current.push({
        x:     clientX,
        y:     clientY,
        vx:    Math.cos(angle) * speed,
        vy:    Math.sin(angle) * speed - 1, // slight upward bias
        life:  1,
        size:  2 + Math.random() * 3.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    if (runningRef.current) return;
    runningRef.current = true;

    function tick() {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);

      for (const p of particlesRef.current) {
        p.x    += p.vx;
        p.y    += p.vy;
        p.vy   += 0.18; // gravity
        p.vx   *= 0.97; // drag
        p.life -= 0.028;

        const alpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${alpha})`);
        ctx.fill();
      }

      if (particlesRef.current.length > 0) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        runningRef.current = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
  }, [ensureCanvas]);

  return { burst };
}

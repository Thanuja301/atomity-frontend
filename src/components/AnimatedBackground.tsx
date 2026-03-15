import { useEffect, useRef } from "react";

type Node = {
  x: number; y: number;
  vx: number; vy: number;
  r: number;
  pulsePhase: number;
  pulseSpeed: number;
};

type Spark = {
  fromIdx: number;
  toIdx: number;
  t: number;       // 0→1 progress along edge
  speed: number;
};

export function AnimatedBackground() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const frameRef   = useRef<number>(0);
  const nodesRef   = useRef<Node[]>([]);
  const sparksRef  = useRef<Spark[]>([]);
  const mouseRef   = useRef({ x: -999, y: -999 });
  const tickRef    = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      if (!canvas) return;
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Track mouse for repulsion
    const onMouse = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", onMouse);

    const N = 32;
    nodesRef.current = Array.from({ length: N }, () => ({
      x:          Math.random() * window.innerWidth,
      y:          Math.random() * window.innerHeight,
      vx:         (Math.random() - 0.5) * 0.32,
      vy:         (Math.random() - 0.5) * 0.32,
      r:          1.4 + Math.random() * 1.8,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.025,
    }));

    const LINK_DIST   = 165;
    const REPEL_DIST  = 120;
    const REPEL_FORCE = 0.6;

    function spawnSpark() {
      const nodes = nodesRef.current;
      // Pick a random pair that are close enough
      const i = Math.floor(Math.random() * nodes.length);
      const j = Math.floor(Math.random() * nodes.length);
      if (i === j) return;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < LINK_DIST) {
        sparksRef.current.push({
          fromIdx: i,
          toIdx:   j,
          t:       0,
          speed:   0.008 + Math.random() * 0.014,
        });
      }
    }

    const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

    function draw(_ts: number) {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tickRef.current++;

      const dark   = isDark();
      const baseAlpha = dark ? 0.55 : 0.42;
      const nodes  = nodesRef.current;
      const mouse  = mouseRef.current;

      // ── Update nodes ──
      for (const n of nodes) {
        // Mouse repulsion
        const mdx  = n.x - mouse.x;
        const mdy  = n.y - mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < REPEL_DIST && mdist > 0.1) {
          const force = (REPEL_DIST - mdist) / REPEL_DIST * REPEL_FORCE;
          n.vx += (mdx / mdist) * force * 0.15;
          n.vy += (mdy / mdist) * force * 0.15;
        }

        // Damping
        n.vx *= 0.985;
        n.vy *= 0.985;

        // Speed cap
        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
        if (speed > 1.2) { n.vx *= 1.2 / speed; n.vy *= 1.2 / speed; }

        n.x += n.vx;
        n.y += n.vy;
        n.pulsePhase += n.pulseSpeed;
        if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      }

      // ── Spawn sparks periodically ──
      if (tickRef.current % 18 === 0 && sparksRef.current.length < 12) spawnSpark();

      // ── Draw edges ──
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx   = nodes[i].x - nodes[j].x;
          const dy   = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * (dark ? 0.13 : 0.1);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(61,219,127,${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.setLineDash([]);
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // ── Draw data-flow sparks along edges ──
      sparksRef.current = sparksRef.current.filter((spark) => spark.t <= 1);
      for (const spark of sparksRef.current) {
        spark.t += spark.speed;
        const a = nodes[spark.fromIdx];
        const b = nodes[spark.toIdx];
        if (!a || !b) continue;
        const sx = a.x + (b.x - a.x) * spark.t;
        const sy = a.y + (b.y - a.y) * spark.t;
        const fade = Math.sin(spark.t * Math.PI); // 0→1→0

        // Glow
        const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, 7);
        grd.addColorStop(0,   `rgba(61,219,127,${0.9 * fade})`);
        grd.addColorStop(0.4, `rgba(61,219,127,${0.3 * fade})`);
        grd.addColorStop(1,   "rgba(61,219,127,0)");
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.95 * fade})`;
        ctx.fill();
      }

      // ── Draw nodes with pulse rings ──
      for (const n of nodes) {
        const pulse = (Math.sin(n.pulsePhase) + 1) / 2; // 0→1

        // Outer pulse ring
        const ringR   = n.r + 3 + pulse * 4;
        const ringAlpha = (0.12 + pulse * 0.1) * baseAlpha;
        ctx.beginPath();
        ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(61,219,127,${ringAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Core dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(61,219,127,${baseAlpha})`;
        ctx.fill();
      }

      frameRef.current = requestAnimationFrame(draw);
    }

    frameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: 0.65,
      }}
    />
  );
}

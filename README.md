# Atomity Frontend Challenge — Option A

## Feature Chosen: Cloud Cost Drill-Down Dashboard (0:30–0:40)

I chose Option A and reimagined it as a full interactive **3-level drill-down cost intelligence dashboard**: Cluster → Namespace → Pod, with a rich popup modal on first click of each bar.

---

## What I Built (Beyond the Video)

The video shows a static bar chart + table. This submission adds:

| Addition | Why |
|---|---|
| 3-level drill-down (Cluster → Namespace → Pod) | Tells a hierarchy story rather than a flat view |
| Click-to-popup `ClusterInfoModal` with ring chart, live metrics, timeline, namespace cards | Deep product thinking — not just a chart |
| Confetti burst when reaching Pod level | Rewards user for completing the exploration |
| Time period filter (7d / 30d / 90d / YTD) with morphing bar heights | Makes data feel alive and real |
| Idle float animation — bars bob gently after 5s of inactivity | Draws attention back to the data |
| Full dark/light theme via CSS variable swap | Demonstrates token architecture depth |

---

## Animation Approach

All animations use **Framer Motion** with purposeful choreography — never "animation for animation's sake".

### Scroll Trigger
`useScrollReveal` uses native `IntersectionObserver` (threshold 8%). It fires once. Every animation is gated behind `isVisible`.

### Entrance Sequence (staggered, not simultaneous)
1. Section heading letters stagger in `y: 18 → 0`, 16ms per character
2. "dollar goes." springs in with `scale: 0.82 → 1` after heading settles
3. Dashboard card slides up `y: 40 → 0` with delay
4. Grid lines draw left-to-right, staggered 90ms apart
5. Bars grow from `height: 0` with `ease: [0.16, 1, 0.3, 1]`, staggered 100ms per bar
6. Table rows slide in from `x: -12`, staggered 70ms per row
7. Count-up numbers animate from 0 via RAF cubic ease-out

### Interaction Animations
- **Bar click**: particle burst (22 pieces, gravity + drag), bar highlights with glow ring
- **Drill transition**: `AnimatePresence mode="wait"` with directional scale + y shift (zoom in / zoom out on reset)
- **Modal open**: scale `0.86 → 1` with ripple rings, top accent bar draws in, 3D tilt follows mouse
- **Time period switch**: bars morph to new heights via key-triggered re-animation; Y-axis labels update
- **Idle state**: bars bob `y: [0, -4, 0]` after 5s of no interaction, staggered by index

### `prefers-reduced-motion`
Checked in 12 places: all canvas animations, particle systems, confetti, typewriter, card tilt, scanline overlay, and the global CSS `@media` rule that kills all CSS `animation` and `transition` durations.

---

## Token Architecture

**Single source of truth** — no component ever writes a raw hex value.

```
src/tokens/index.ts   ← TypeScript typed aliases: "var(--color-accent-green)" etc.
src/global.css        ← All :root CSS custom properties + [data-theme="dark"] overrides
```

Token categories:
- `colors.*` — 20 semantic color tokens (bg, text, accent, border, pill, cluster identity)
- `spacing.*` — xs/sm/md/lg/xl/2xl/3xl
- `radius.*` — sm/md/lg/xl/full

Dark mode is a single `data-theme="dark"` attribute toggle — zero JS color logic in components. Theme transition is CSS `transition: background-color 0.4s ease` on every element.

---

## Data Fetching & Caching

**API**: `https://dummyjson.com/products?limit=12`  
12 products fetched once → deterministically mapped to Cluster/Namespace/Pod rows. Price → CPU cost, rating → efficiency score, discountPercentage → efficiency variation.

**Library**: TanStack Query v5
- `staleTime: 5 minutes` — network tab shows zero redundant requests on revisit
- `gcTime: 10 minutes` — data stays in memory between navigations
- States handled: loading skeleton (bars animate up), error (retry button), success

---

## Modern CSS Used

| Feature | Where |
|---|---|
| `clamp()` | Font sizes, padding, gap throughout — 15+ uses |
| `color-mix()` | Bar tinting, hover overlays, glow shadows, badge backgrounds — 25+ uses |
| `margin-inline: auto` | Card centering, logical properties throughout |
| CSS custom properties + `[data-theme]` | Full dark/light token swap |
| `@container` | Dashboard container query in global.css |
| CSS nesting | Focus-visible, scrollbar, nav-link rules in global.css |
| `backdrop-filter: blur()` | Nav glassmorphism, modal backdrop |
| `@keyframes` | livePulse, logoPing, glowDrift, scanline, skeletonPulse |

---

## Component Structure

```
src/
  tokens/
    index.ts                    ← CSS var typed references + spacing/radius constants

  hooks/
    useCloudMetrics.ts          ← TanStack Query, DummyJSON → ClusterRow mapping
    useCountUp.ts               ← RAF cubic ease-out number animation
    useScrollReveal.ts          ← IntersectionObserver, fires once
    useParticleBurst.ts         ← Canvas particle explosion on bar click
    usePodCelebration.ts        ← Confetti canvas burst on pod drill
    useTimePeriodMultipliers.ts ← Bar height scaling per time period
    useIdleFloat.ts             ← Detects 5s idle for bar float animation
    useTypewriter.ts            ← Character-by-character badge typing
    useScrollProgress.ts        ← Page scroll 0→1 for progress bar

  components/
    App.tsx                     ← QueryClientProvider, nav, footer, page layout
    global.css                  ← All tokens, keyframes, modern CSS, reset

    AnimatedBackground.tsx      ← Canvas particle network (mouse repulsion + sparks)
    AmbientGlow.tsx             ← CSS drifting glow blobs behind card
    CardTilt.tsx                ← 3D mouse-tracking tilt wrapper
    DataFlowBeam.tsx            ← Scan beam on drill/period transitions
    FloatingTicker.tsx          ← Live cost marquee (Web Animations API + live nudge)
    HeroSection.tsx             ← Typewriter badge, morphing word, parallax, count-up stats
    LiveClock.tsx               ← UTC seconds flip animation in nav
    MagneticCursor.tsx          ← Custom lagging cursor with click burst
    ScanlineOverlay.tsx         ← Subtle CRT scan effect (RAF)
    SectionDivider.tsx          ← Animated SVG wave with traveling dot
    ThemeToggle.tsx             ← Dark/light toggle with icon flip

    CostDashboard/
      index.tsx                 ← Orchestrator: drill state, time period, modal state
      CostBar.tsx               ← Stacked segments, shimmer, hover glow, idle float
      CostTable.tsx             ← Sparklines, count-up cells, ripple on click
      ClusterInfoModal.tsx      ← Full popup: ring chart, live metrics, timeline, NS cards
      BarTooltip.tsx            ← Hover tooltip with mini resource bars
      Sparkline.tsx             ← SVG draw-in trend line
      DrillBreadcrumb.tsx       ← Animated aggregation pill + popover
      DrillProgressTrail.tsx    ← Stepper with traveling particle on active segment
      FilterPill.tsx            ← Framer layoutId sliding active background
      LoadingSkeleton.tsx       ← Bars rise up like real bars during load
      ErrorState.tsx            ← Error + animated retry
```

---

## Responsiveness

- `clamp()` used throughout — fluid at all widths, no fixed breakpoints needed for most elements
- Table has `overflowX: auto` with `minWidth: 600px` for mobile scroll
- Modal: `width: min(620px, calc(100vw - 24px))` + `maxHeight: calc(100vh - 40px)` + `overflowY: auto`
- Nav links hidden below 768px via `.nav-link { display: none }`, shown above via `@media`
- Hero stat cards `flexWrap: wrap` for mobile stacking
- Bar chart gap and padding use `clamp(12px, 2.5vw, 24px)`

---

## Accessibility

- Semantic HTML: `<section>`, `<main>`, `<header>`, `<nav>`, `<footer>`, `<h1>`, `<h2>`, `role="dialog"`, `role="group"`, `role="marquee"`, `aria-label` on all interactive regions
- `aria-pressed` on bar buttons, `aria-selected` on table rows, `aria-modal` on modal
- `aria-busy` on loading skeleton, `aria-hidden` on all decorative elements
- Keyboard: arrow left/right navigates bars, Enter drills, Escape closes modal
- `prefers-reduced-motion` respected in 12 locations + global CSS override
- `:focus-visible` rings on all interactive elements (green, role-specific offsets)
- Skip-to-content link in index.html

---

## Libraries

| Library | Version | Reason |
|---|---|---|
| **Framer Motion** | 12.x | Scroll triggers, spring physics, AnimatePresence, layoutId sliding pill, useMotionTemplate |
| **TanStack Query** | 5.x | Cache management, loading/error states, staleTime |
| **Tailwind CSS** | 3.x | Layout utilities only — all colors via CSS vars, never Tailwind color classes |
| **Vite + React 19 + TypeScript** | latest | Fast HMR, strict TS for component safety |

Zero pre-built UI component libraries used. Every card, badge, pill, table, chart, and modal is built from scratch.

---

## Tradeoffs & Decisions

**DummyJSON mapping** — The data is deterministically seeded from product prices/ratings. It produces realistic-looking cost distributions without needing a real cloud billing API. In production this would connect to AWS Cost Explorer or a GraphQL cost endpoint.

**Drill reuses same 4 rows at each level** — Rather than generating 64 unique pods, each level shows 4 rows. This keeps the demo scannable and focuses attention on the interaction pattern, not data volume.

**No routing** — Drill state is React state, not URL state. This keeps the demo simple. In production, each drill level would be a URL param (`?level=namespace&parent=cluster-a`) for shareability and back-button support.

**Canvas for particles/confetti** — Used `useRef` canvas layers appended to `document.body` so they're not clipped by any parent `overflow: hidden`. Cleaned up on unmount.

**Web Animations API for ticker** — The FloatingTicker uses `el.animate()` instead of Framer Motion for the infinite scroll, because Framer's `useAnimation` had a race condition on mount. WAAPI `.pause()` / `.play()` is more reliable for this pattern.

---

## What I Would Improve With More Time

1. **Real cost API** — AWS Cost Explorer, GCP Billing API, or a Supabase/Postgres mock with realistic historical data
2. **URL-based drill state** — `?cluster=A&level=namespace` so the view is shareable and bookmarkable  
3. **Stacked bar color segments** — currently all one green hue; could decompose into distinct colors per resource type with a legend
4. **CSV export** — the "Export CSV" button in the modal is a stub; would need to serialize the current view's rows + headers
5. **Alert rules** — "Set Alert" could open a threshold editor that persists to localStorage
6. **Websocket live data** — replace the `setInterval` nudges in `LiveMetricTicker` and `FloatingTicker` with a real WebSocket stream
7. **More commit granularity** — feature was developed iteratively across many sessions; a real submission would show atomic commits per feature

---

## Deployment

```bash
npm install
npm run dev        # → http://localhost:5173
npm run build      # → /dist
```

Deploy to Vercel: connect GitHub repo → auto-detected as Vite → one click.
Deploy Vercel Link : https://atomity-vite-project.vercel.app/?_vercel_share=QYcqqybA0CJEYTDpjRLWIuHUw2yWBQeI

import { motion, AnimatePresence } from "framer-motion";

type Props = { trigger: string | number };

/** Full-width horizontal beam that sweeps left→right when `trigger` changes */
export function DataFlowBeam({ trigger }: Props) {
  return (
    <AnimatePresence>
      <motion.div
        key={trigger}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: "linear-gradient(90deg, transparent, var(--color-accent-green), transparent)",
          transformOrigin: "left center",
          pointerEvents: "none",
          zIndex: 20,
          boxShadow: "0 0 8px var(--color-accent-green)",
        }}
      />
    </AnimatePresence>
  );
}

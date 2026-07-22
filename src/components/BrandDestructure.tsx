import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { TradingDashboard } from "./TradingDashboard";

const BRAND = "Tradeonn Academy";

export function BrandDestructure() {
  const [exploded, setExploded] = useState(false);

  return (
    <div className="relative w-full flex flex-col items-center">
      <AnimatePresence mode="wait">
        {!exploded ? (
          <motion.button
            key="brand"
            onClick={() => setExploded(true)}
            className="relative select-none cursor-pointer"
            exit={{ opacity: 0 }}
          >
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-1">
              {BRAND.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold text-gradient-hero inline-block"
                  initial={{ opacity: 0, y: 40, rotateX: -60 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{
                    delay: i * 0.04,
                    type: "spring",
                    stiffness: 100,
                  }}
                  whileHover={{ y: -6, scale: 1.1 }}
                >
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              ))}
            </div>
            <motion.p
              className="mt-6 font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              ↓ tap the name to reveal the market ↓
            </motion.p>
          </motion.button>
        ) : (
          <motion.div
            key="dashboard"
            className="w-full max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Exploding letters */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {BRAND.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/4 text-5xl md:text-7xl font-bold text-gradient-hero"
                  initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                  animate={{
                    x: (Math.random() - 0.5) * 800,
                    y: (Math.random() - 0.5) * 600,
                    opacity: 0,
                    rotate: Math.random() * 720 - 360,
                    scale: 0.3,
                  }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                >
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              ))}
            </div>

            <TradingDashboard />

            <div className="text-center mt-6">
              <button
                onClick={() => setExploded(false)}
                className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
              >
                ← rebuild brand
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

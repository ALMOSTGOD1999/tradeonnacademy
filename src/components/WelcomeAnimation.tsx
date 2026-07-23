import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";

export function WelcomeAnimation({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 700);
    }, 3800);
    return () => clearTimeout(t);
  }, [onDone]);

  // Staircase points: person climbs up 6 steps
  const steps = [
    { x: 60, y: 340 },
    { x: 140, y: 300 },
    { x: 220, y: 250 },
    { x: 300, y: 200 },
    { x: 380, y: 140 },
    { x: 460, y: 80 },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background grid-bg overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.7 }}
        >
          <div className="absolute inset-0 bg-gradient-radial" />

          <div className="relative flex flex-col items-center gap-8">
            <svg viewBox="0 0 540 400" className="w-[min(90vw,640px)] h-auto">
              {/* Grid baseline */}
              <motion.line
                x1="20"
                y1="380"
                x2="520"
                y2="380"
                stroke="var(--muted-foreground)"
                strokeWidth="1"
                strokeDasharray="4 4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5 }}
              />

              {/* Staircase steps */}
              {steps.map((s, i) => {
                const next = steps[i + 1] ?? { x: s.x + 80, y: s.y };
                return (
                  <g key={i}>
                    <motion.line
                      x1={s.x}
                      y1={s.y}
                      x2={next.x}
                      y2={s.y}
                      stroke="var(--neon)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ delay: 0.3 + i * 0.35, duration: 0.3 }}
                    />
                    <motion.line
                      x1={next.x}
                      y1={s.y}
                      x2={next.x}
                      y2={next.y}
                      stroke="var(--cyan)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ delay: 0.45 + i * 0.35, duration: 0.25 }}
                    />
                  </g>
                );
              })}

              {/* Rising trend line overlay */}
              <motion.path
                d="M 20 380 L 60 340 L 140 300 L 220 250 L 300 200 L 380 140 L 460 80 L 520 40"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="2"
                strokeDasharray="6 6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 2.2, duration: 1 }}
              />
              <defs>
                <linearGradient id="grad" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--neon)" />
                  <stop offset="100%" stopColor="var(--magenta)" />
                </linearGradient>
              </defs>

              {/* Person climbing */}
              <motion.g
                initial={{ x: 40, y: 340 }}
                animate={{
                  x: steps.map((s) => s.x - 20),
                  y: steps.map((s) => s.y - 40),
                }}
                transition={{
                  duration: 2.1,
                  delay: 0.4,
                  times: [0, 0.2, 0.4, 0.6, 0.8, 1],
                  ease: "easeInOut",
                }}
              >
                <circle cx="20" cy="10" r="8" fill="var(--gold)" />
                <line
                  x1="20"
                  y1="18"
                  x2="20"
                  y2="34"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <motion.line
                  x1="20"
                  y1="24"
                  x2="12"
                  y2="30"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  animate={{ rotate: [0, 30, 0, -30, 0] }}
                  style={{ originX: "20px", originY: "24px" }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                />
                <motion.line
                  x1="20"
                  y1="24"
                  x2="28"
                  y2="30"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  animate={{ rotate: [0, -30, 0, 30, 0] }}
                  style={{ originX: "20px", originY: "24px" }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                />
                <motion.line
                  x1="20"
                  y1="34"
                  x2="14"
                  y2="40"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  animate={{ rotate: [0, 30, 0, -30, 0] }}
                  style={{ originX: "20px", originY: "34px" }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                />
                <motion.line
                  x1="20"
                  y1="34"
                  x2="26"
                  y2="40"
                  stroke="var(--gold)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  animate={{ rotate: [0, -30, 0, 30, 0] }}
                  style={{ originX: "20px", originY: "34px" }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                />
              </motion.g>

              {/* Sparkle at peak */}
              <motion.circle
                cx="460"
                cy="80"
                r="10"
                fill="var(--neon)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 0.6] }}
                transition={{ delay: 2.6, duration: 0.6 }}
              />
            </svg>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.6, duration: 0.5 }}
            >
              <p className="font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground mb-2">
                Welcome to
              </p>
              <h2 className="text-4xl md:text-5xl font-bold text-gradient-hero">
                <span className="inline-block">Tradeonn</span>{" "}
                <span className="inline-block">Academy</span>
              </h2>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

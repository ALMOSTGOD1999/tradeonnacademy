import { motion } from "motion/react";
import { TrendingUp, Activity, DollarSign, BarChart3 } from "lucide-react";

const path =
  "M 0 180 L 40 160 L 80 170 L 120 130 L 160 140 L 200 100 L 240 110 L 280 70 L 320 80 L 360 40 L 400 20";

const areaPath = `${path} L 400 220 L 0 220 Z`;

export function TradingDashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="relative rounded-2xl border border-border bg-card p-5 shadow-glow"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            TRDN/USD
          </p>
          <div className="flex items-baseline gap-2">
            <motion.span
              className="text-2xl font-bold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              $1,428.<span className="text-primary">72</span>
            </motion.span>
            <span className="text-xs font-mono text-primary flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +24.6%
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          {["1D", "1W", "1M", "1Y"].map((t, i) => (
            <button
              key={t}
              className={`text-[10px] font-mono px-2 py-1 rounded ${i === 2 ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 400 220" className="w-full h-40">
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--neon)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--neon)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="line" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--cyan)" />
            <stop offset="100%" stopColor="var(--neon)" />
          </linearGradient>
        </defs>

        {[40, 80, 120, 160].map((y) => (
          <line
            key={y}
            x1="0"
            x2="400"
            y1={y}
            y2={y}
            stroke="var(--border)"
            strokeDasharray="2 4"
          />
        ))}

        <motion.path
          d={areaPath}
          fill="url(#area)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        />
        <motion.path
          d={path}
          fill="none"
          stroke="url(#line)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.6, duration: 1.6, ease: "easeOut" }}
        />
        <motion.circle
          cx="400"
          cy="20"
          r="5"
          fill="var(--neon)"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.8, 1] }}
          transition={{ delay: 2.2, duration: 0.4 }}
        />
        <motion.circle
          cx="400"
          cy="20"
          r="10"
          fill="var(--neon)"
          opacity="0.3"
          animate={{ scale: [1, 2, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ repeat: Infinity, duration: 2, delay: 2.4 }}
        />
      </svg>

      <div className="grid grid-cols-3 gap-3 mt-4">
        {[
          {
            icon: DollarSign,
            label: "Volume",
            value: "$2.4M",
            color: "text-cyan",
          },
          {
            icon: Activity,
            label: "Volatility",
            value: "Low",
            color: "text-primary",
          },
          {
            icon: BarChart3,
            label: "RSI",
            value: "62.4",
            color: "text-magenta",
          },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6 + i * 0.15 }}
            className="rounded-lg bg-muted/40 p-2 border border-border"
          >
            <div className="flex items-center gap-1 mb-1">
              <s.icon className={`w-3 h-3 ${s.color}`} />
              <span className="text-[9px] font-mono uppercase text-muted-foreground">
                {s.label}
              </span>
            </div>
            <p className="text-sm font-semibold">{s.value}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

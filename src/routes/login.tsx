import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { z } from "zod";
import { useAuth } from "@/lib/auth/auth-provider";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  LineChart,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

const searchSchema = z.object({
  mode: z.enum(["login", "signup"]).optional(),
  ref: z.string().optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Log in · Tradeonn Academy" },
      {
        name: "description",
        content:
          "Access your Tradeonn Academy dashboard, courses, and live trading desk.",
      },
      { property: "og:title", content: "Log in · Tradeonn Academy" },
      {
        property: "og:description",
        content:
          "Access your Tradeonn Academy dashboard, courses, and live trading desk.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { signIn, signUp, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(search.mode ?? "login");
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [pan, setPan] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        const result = await signIn(email, password);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        toast.success("Welcome back!");
        // Navigate based on role
        if (result.role === "super_admin" || result.role === "admin") {
          navigate({ to: "/admin" });
        } else {
          navigate({ to: "/" });
        }
      } else {
        const result = await signUp(
          email,
          password,
          name || email.split("@")[0],
          search.ref,
          { phone, bankAccount, ifsc, pan },
        );
        if (result.error) {
          toast.error(result.error);
          return;
        }
        toast.success("Account created! Check your email to confirm.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background overflow-hidden">
      {/* Left visual */}
      <div className="relative hidden lg:flex items-center justify-center grid-bg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial" />
        <div className="relative z-10 p-12 max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 mb-16 group">
            <ArrowLeft className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:-translate-x-1 transition-all" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground group-hover:text-primary">
              Back home
            </span>
          </Link>

          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-hero shadow-glow flex items-center justify-center">
              <LineChart className="w-5 h-5 text-background" strokeWidth={3} />
            </div>
            <span className="font-bold text-xl">
              Tradeonn<span className="text-primary">.</span>
            </span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold leading-tight mb-4"
          >
            The market opens at <span className="text-gradient-hero">9:30</span>
            .<br />
            You should be ready.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-10"
          >
            Sign in to your desk — charts, mentor DMs, and today's plan waiting
            for you.
          </motion.p>

          <FloatingChart />
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-12 relative">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="font-mono text-xs uppercase tracking-widest">
                Back
              </span>
            </Link>
            <ThemeToggle />
          </div>

          {/* Tabs */}
          <div className="relative flex p-1 rounded-xl bg-muted mb-8 border border-border">
            <motion.div
              layoutId="tab-pill"
              className="absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-primary shadow-glow"
              animate={{ x: mode === "login" ? 4 : "calc(100% + 4px)" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`relative z-10 flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors ${
                  mode === m
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-3xl font-bold mb-2">
                {mode === "login" ? "Welcome back." : "Create your desk."}
              </h2>
              <p className="text-sm text-muted-foreground mb-8">
                {mode === "login"
                  ? "Log in to pick up where the market left you."
                  : "7-day free trial. No card. Real charts."}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <>
                    <Field
                      icon={User}
                      type="text"
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <PlainField
                      type="tel"
                      placeholder="Phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <PlainField
                        type="text"
                        placeholder="Bank A/C No"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                      />
                      <PlainField
                        type="text"
                        placeholder="IFSC"
                        value={ifsc}
                        onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      />
                    </div>
                    <PlainField
                      type="text"
                      placeholder="PAN"
                      value={pan}
                      onChange={(e) => setPan(e.target.value.toUpperCase())}
                    />
                    {search.ref && (
                      <p className="text-xs text-primary font-mono">
                        Referred by: {search.ref}
                      </p>
                    )}
                  </>
                )}
                <Field
                  icon={Mail}
                  type="email"
                  placeholder="you@trades.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="group relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:shadow-glow focus:outline-none transition-all placeholder:text-muted-foreground text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {mode === "login" && (
                  <div className="flex justify-end">
                    <a
                      href="#"
                      className="text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-primary"
                    >
                      Forgot?
                    </a>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="group w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow hover:shadow-magenta transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      {mode === "login" ? "Enter desk" : "Start trading"}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>

                <div className="relative py-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      or continue with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {["Google", "Apple"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="py-2.5 rounded-xl border border-border hover:border-primary hover:text-primary text-sm font-semibold transition-all"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </form>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

function Field({
  icon: Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon: typeof Mail }) {
  return (
    <div className="group relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" />
      <input
        {...props}
        className="w-full pl-10 pr-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:shadow-glow focus:outline-none transition-all placeholder:text-muted-foreground text-sm"
      />
    </div>
  );
}

function PlainField({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:shadow-glow focus:outline-none transition-all placeholder:text-muted-foreground text-sm"
    />
  );
}

function FloatingChart() {
  const path =
    "M 0 120 L 40 100 L 80 108 L 120 78 L 160 84 L 200 54 L 240 60 L 280 30 L 320 10";
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="rounded-2xl border border-border bg-card p-5 shadow-glow"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          TRDN · Live
        </span>
        <span className="font-mono text-[10px] text-primary">▲ +24.6%</span>
      </div>
      <svg viewBox="0 0 320 130" className="w-full h-32">
        <defs>
          <linearGradient id="loginArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--neon)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--neon)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="loginLine" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--cyan)" />
            <stop offset="100%" stopColor="var(--neon)" />
          </linearGradient>
        </defs>
        <motion.path
          d={`${path} L 320 130 L 0 130 Z`}
          fill="url(#loginArea)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        />
        <motion.path
          d={path}
          fill="none"
          stroke="url(#loginLine)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.7, duration: 1.4 }}
        />
      </svg>
    </motion.div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { WelcomeAnimation } from "@/components/WelcomeAnimation";
import { BrandDestructure } from "@/components/BrandDestructure";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  LineChart,
  GraduationCap,
  Users,
  Zap,
  Shield,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createBooking } from "@/routes/api/bookings";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const [welcomed, setWelcomed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingName, setBookingName] = useState("");
  const [bookingEmail, setBookingEmail] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingService, setBookingService] = useState("consultation");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {!welcomed && <WelcomeAnimation onDone={() => setWelcomed(true)} />}

      {/* NAV */}
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: welcomed ? 1 : 0 }}
        transition={{ duration: 0.6, delay: welcomed ? 0.1 : 0 }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/60 border-b border-border"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary shadow-glow flex items-center justify-center">
              <LineChart
                className="w-4 h-4 text-primary-foreground"
                strokeWidth={3}
              />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Tradeonn<span className="text-primary">.</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <a href="#courses" className="hover:text-primary transition-colors">
              Courses
            </a>
            <a href="#mentors" className="hover:text-primary transition-colors">
              Mentors
            </a>
            <a href="#pricing" className="hover:text-primary transition-colors">
              Pricing
            </a>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/login"
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/login"
              search={{ mode: "signup" }}
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-primary-foreground shadow-glow hover:scale-105 transition-transform"
            >
              Sign up
            </Link>
          </div>
          <button
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border overflow-hidden"
            >
              <div className="px-6 py-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>
                <Link
                  to="/login"
                  className="block text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link
                  to="/login"
                  search={{ mode: "signup" }}
                  className="block text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-primary-foreground shadow-glow text-center hover:scale-105 transition-transform"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign up
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* HERO */}
      <section className="relative pt-32 pb-20 grid-bg">
        <div className="absolute inset-0 bg-gradient-radial pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: welcomed ? 1 : 0, x: welcomed ? 0 : -20 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                Live cohort · Nov 2026
              </span>
            </motion.div>

            <BrandDestructure />

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: welcomed ? 1 : 0, y: welcomed ? 0 : 20 }}
              transition={{ delay: 0.8 }}
              className="mt-8 text-lg text-muted-foreground max-w-lg"
            >
              A hands-on trading academy where charts talk back. Build strategy,
              sharpen intuition, and stack green candles — one lesson at a time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: welcomed ? 1 : 0, y: welcomed ? 0 : 20 }}
              transition={{ delay: 1 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/login"
                search={{ mode: "signup" }}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow hover:shadow-magenta transition-all"
              >
                Start free trial
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#courses"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all font-semibold"
              >
                Explore curriculum
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: welcomed ? 1 : 0 }}
              transition={{ delay: 1.2 }}
              className="mt-10 grid grid-cols-3 gap-4 max-w-md"
            >
              {[
                { v: "42k+", l: "Traders" },
                { v: "89%", l: "Win-rate week" },
                { v: "24/7", l: "Live desk" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-2xl font-bold text-gradient-hero">
                    {s.v}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {s.l}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* right column filled by BrandDestructure exploding into dashboard on desktop OR stacked below */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: welcomed ? 1 : 0, scale: welcomed ? 1 : 0.9 }}
            transition={{ delay: 1.3, duration: 0.6 }}
            className="hidden lg:block"
          >
            <FloatingCards />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="courses" className="relative py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-primary mb-3">
              The curriculum
            </p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">
              Trade with clarity.{" "}
              <span className="text-gradient-hero">Not luck.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: GraduationCap,
                title: "Structured courses",
                body: "From candlesticks to options greeks — modules that build on each other, not scatter you.",
                color: "text-primary",
              },
              {
                icon: Users,
                title: "1:1 mentor desk",
                body: "Sit next to a pro trader. Get your P&L reviewed weekly and your blind spots called out.",
                color: "text-accent",
              },
              {
                icon: Zap,
                title: "Live paper markets",
                body: "Practice on real-time price feeds with fake capital. Break rules safely. Then don't.",
                color: "text-secondary",
              },
              {
                icon: LineChart,
                title: "Signal lab",
                body: "Build indicators in-app. Backtest against 10 years of data. Ship strategies to your dashboard.",
                color: "text-primary",
              },
              {
                icon: Shield,
                title: "Risk-first mindset",
                body: "We teach position sizing before profits. Preserve capital, then multiply it.",
                color: "text-accent",
              },
              {
                icon: Zap,
                title: "Community edge",
                body: "42k traders sharing setups, calls, and lessons. Alpha compounds when it's shared.",
                color: "text-secondary",
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -6 }}
                className="rounded-2xl border border-border bg-card p-6 hover:border-primary/50 hover:shadow-glow transition-all"
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-4 ${f.color}`}
                >
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className="relative py-24">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-primary mb-3">
              Get started
            </p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold">
              Book a Free Consultation
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Not sure where to start? Book a free session with our team and get
              personalized guidance on your trading journey.
            </p>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-border bg-card p-8 space-y-6"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!bookingName.trim() || !bookingEmail.trim()) {
                toast.error("Please fill in your name and email.");
                return;
              }
              setBookingLoading(true);
              try {
                await createBooking({
                  data: {
                    fullName: bookingName.trim(),
                    email: bookingEmail.trim(),
                    phone: bookingPhone.trim() || undefined,
                    serviceType: bookingService,
                    preferredDate: bookingDate || undefined,
                    preferredTime: bookingTime.trim() || undefined,
                    message: bookingMessage.trim() || undefined,
                  },
                });
                toast.success(
                  "Booking submitted! We'll get back to you shortly.",
                );
                setBookingName("");
                setBookingEmail("");
                setBookingPhone("");
                setBookingService("consultation");
                setBookingDate("");
                setBookingTime("");
                setBookingMessage("");
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Something went wrong.",
                );
              } finally {
                setBookingLoading(false);
              }
            }}
          >
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={bookingName}
                  onChange={(e) => setBookingName(e.target.value)}
                  required
                  placeholder="John Doe"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email <span className="text-destructive">*</span>
                </label>
                <input
                  type="email"
                  value={bookingEmail}
                  onChange={(e) => setBookingEmail(e.target.value)}
                  required
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  value={bookingPhone}
                  onChange={(e) => setBookingPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Service Type
                </label>
                <select
                  value={bookingService}
                  onChange={(e) => setBookingService(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                >
                  <option value="consultation">Free Consultation</option>
                  <option value="trading_course">Trading Course</option>
                  <option value="demat_account">Demat Account Opening</option>
                  <option value="advisory">Advisory Services</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Preferred Time
                </label>
                <input
                  type="text"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  placeholder="e.g. Morning, 10 AM"
                  className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea
                value={bookingMessage}
                onChange={(e) => setBookingMessage(e.target.value)}
                rows={4}
                placeholder="Tell us about your trading experience or what you'd like help with..."
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none transition-colors resize-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={bookingLoading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow hover:shadow-magenta hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {bookingLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Booking
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden p-12 md:p-16 text-center bg-gradient-hero shadow-glow"
          >
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
                Your first green week starts Monday.
              </h2>
              <p className="text-white/80 max-w-xl mx-auto mb-8">
                Join 42,000 traders learning the craft, not chasing tips. 7-day
                trial. No card required.
              </p>
              <Link
                to="/login"
                search={{ mode: "signup" }}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-background text-foreground font-bold hover:scale-105 transition-transform"
              >
                Claim your seat <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-between gap-4 text-xs font-mono text-muted-foreground uppercase tracking-widest">
          <span>© 2026 Tradeonn Academy</span>
          <span>Markets are risky. Learn responsibly.</span>
        </div>
      </footer>
    </div>
  );
}

function FloatingCards() {
  return (
    <div className="relative h-[520px]">
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute top-0 right-0 w-72 rounded-2xl border border-border bg-card p-4 shadow-glow"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Order book
        </p>
        <div className="mt-2 space-y-1">
          {[
            { p: "1428.72", q: "+240", up: true },
            { p: "1427.10", q: "-180", up: false },
            { p: "1428.90", q: "+95", up: true },
            { p: "1426.40", q: "-64", up: false },
          ].map((r, i) => (
            <div key={i} className="flex justify-between text-xs font-mono">
              <span className={r.up ? "text-primary" : "text-destructive"}>
                {r.p}
              </span>
              <span className="text-muted-foreground">{r.q}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        className="absolute top-32 left-0 w-64 rounded-2xl border border-border bg-card p-4 shadow-magenta"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Portfolio
        </p>
        <p className="text-3xl font-bold mt-1">$28,420</p>
        <p className="text-xs text-primary font-mono">▲ +$1,204 today</p>
        <div className="mt-3 flex gap-1 items-end h-10">
          {[3, 5, 4, 7, 6, 8, 6, 9, 7, 10, 9, 12].map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h * 8}%` }}
              transition={{ delay: 1.5 + i * 0.05, duration: 0.4 }}
              className="flex-1 bg-gradient-to-t from-secondary to-primary rounded-t"
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, 1, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        className="absolute bottom-0 right-8 w-80"
      >
        <MiniChart />
      </motion.div>
    </div>
  );
}

function MiniChart() {
  const path =
    "M 0 90 L 30 80 L 60 85 L 90 65 L 120 70 L 150 50 L 180 55 L 210 35 L 240 40 L 270 20 L 300 10";
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-glow">
      <div className="flex justify-between mb-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          BTC / 1H
        </span>
        <span className="font-mono text-[10px] text-primary">+8.4%</span>
      </div>
      <svg viewBox="0 0 300 100" className="w-full h-24">
        <defs>
          <linearGradient id="mini" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--cyan)" />
            <stop offset="100%" stopColor="var(--neon)" />
          </linearGradient>
        </defs>
        <motion.path
          d={path}
          fill="none"
          stroke="url(#mini)"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.6, duration: 1.4 }}
        />
      </svg>
    </div>
  );
}

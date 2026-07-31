import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import {
  listInvestments,
  createInvestment,
  getInvestmentDetail,
} from "@/routes/api/investments";
import { uploadPaymentProof } from "@/routes/api/upload";
import { getDownlines } from "@/routes/api/admin";
import { getMyCommissions } from "@/routes/api/commissions";
import type { Investment, Profile } from "@/lib/supabase/types";
import {
  Landmark,
  Plus,
  Eye,
  Network,
  Users,
  TrendingUp,
  LogOut,
  Copy,
  Check,
  Wallet,
  Share2,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard · Tradeonn Academy" }],
  }),
  component: UserDashboard,
});

function UserDashboard() {
  const { profile, user, signOut, impersonatingProfile, stopImpersonating } =
    useAuth();
  const navigate = useNavigate();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [downlines, setDownlines] = useState<Profile[]>([]);
  const [commissions, setCommissions] = useState<
    {
      id: string;
      name: string;
      percentage: number;
      investment_name: string;
      investment_amount: number;
      commission_per_month: number;
      total_commission: number;
      months_paid: number;
      earned_so_far: number;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [showDetail, setShowDetail] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const referralLink = profile?.user_id
    ? `${window.location.origin}/login?ref=${profile.user_id}`
    : "";

  const copyReferral = () => {
    if (!referralLink) return;
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = referralLink;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(referralLink).catch(fallback);
    } else {
      fallback();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = async () => {
    if (!referralLink || !navigator.share) return;
    try {
      await navigator.share({
        title: "Tradeonn Academy",
        text: "Join Tradeonn Academy through my link and start your trading journey!",
        url: referralLink,
      });
    } catch {
      // User dismissed the share sheet — nothing to do
    }
  };

  const fetch = useCallback(() => {
    if (!profile?.id || !profile?.user_id) return;
    Promise.all([
      listInvestments({ data: { callerId: profile.id } }),
      getDownlines({ data: { callerId: profile.id } }),
      getMyCommissions({
        data: { userId: profile.id, userTrdId: profile.user_id },
      }),
    ])
      .then(([inv, dls, comms]) => {
        setInvestments(inv);
        setDownlines(dls);
        setCommissions(comms);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id, profile?.user_id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const openDetail = async (inv: Investment) => {
    try {
      const d = await getInvestmentDetail({ data: { investmentId: inv.id } });
      setShowDetail(d);
    } catch {
      setShowDetail(inv);
    }
  };

  const active = investments.filter((i) => i.status === "active");
  const pending = investments.filter(
    (i) => i.status === "pending_admin" || i.status === "pending_super",
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Impersonation banner */}
      {impersonatingProfile && (
        <div className="bg-yellow-500/20 border-b border-yellow-500/50 px-4 py-2 text-center text-sm">
          <span className="text-yellow-400">
            Viewing as{" "}
            {impersonatingProfile.display_name || impersonatingProfile.email} (
            {impersonatingProfile.user_id})
          </span>
          <button
            onClick={async () => {
              await stopImpersonating();
              navigate({ to: "/admin" });
            }}
            className="ml-4 text-xs px-3 py-1 rounded bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
          >
            Exit view
          </button>
        </div>
      )}
      {/* Navbar */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary shadow-glow flex items-center justify-center">
              <TrendingUp
                className="w-4 h-4 text-primary-foreground"
                strokeWidth={3}
              />
            </div>
            <span className="font-bold text-lg">
              Tradeonn<span className="text-primary">.</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-primary">
              {profile?.user_id}
            </span>
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            <button
              onClick={signOut}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats row */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={Landmark}
            label="Active investments"
            value={String(active.length)}
          />
          <StatCard
            icon={TrendingUp}
            label="Pending"
            value={String(pending.length)}
          />
          <StatCard
            icon={Network}
            label="Downlines"
            value={loading ? "..." : String(downlines.length)}
          />
        </div>

        {/* Invite & Earn */}
        {referralLink && (
          <div className="rounded-2xl border border-border bg-card p-5 mb-8 bg-linear-to-r from-primary/10 to-transparent">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-primary" />
              <h2 className="font-bold">Invite &amp; Earn</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Share your link — when someone signs up through it, they join your
              downline and you earn commissions.
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={referralLink}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-xs font-mono text-primary truncate"
              />
              <button
                onClick={copyReferral}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold shadow-glow hover:opacity-90 transition-opacity shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? "Copied!" : "Copy link"}
              </button>
              {typeof navigator !== "undefined" && "share" in navigator && (
                <button
                  onClick={shareReferral}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border hover:border-primary text-xs sm:text-sm font-medium transition-colors shrink-0"
                >
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">My Investments</h2>
          <div className="flex gap-2">
            <button
              onClick={copyReferral}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border hover:border-primary text-xs sm:text-sm font-medium transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-primary" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {copied ? "Copied!" : "Referral"}
              </span>
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow"
            >
              <Plus className="w-4 h-4" />
              Add Investment
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Loading...
          </div>
        ) : investments.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <Landmark className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <h3 className="font-bold mb-1">No investments yet</h3>
            <p className="text-sm text-muted-foreground">
              Click "Add Investment" to create your first investment.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {investments.map((inv) => (
              <InvCard key={inv.id} inv={inv} onView={() => openDetail(inv)} />
            ))}
          </div>
        )}

        {/* Commissions */}
        <h2 className="text-xl font-bold mt-12 mb-4 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-primary" />
          My Commissions
        </h2>
        {commissions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No commission allocations yet.
          </p>
        ) : (
          <div className="space-y-3">
            {commissions.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">
                    {c.investment_name}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {c.name} · {c.percentage}%
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-primary">
                    ₹{c.commission_per_month.toLocaleString()}/mo
                  </div>
                  <div className="text-[10px] text-green-400">
                    Earned ₹{c.earned_so_far.toLocaleString()} · Total ₹
                    {c.total_commission.toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
              <span className="text-xs text-muted-foreground uppercase tracking-widest">
                Total earned
              </span>
              <span className="text-lg font-bold text-primary">
                ₹
                {commissions
                  .reduce((s, c) => s + c.earned_so_far, 0)
                  .toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Downlines */}
        <h2 className="text-xl font-bold mt-12 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Downlines
        </h2>
        {downlines.length === 0 ? (
          <p className="text-sm text-muted-foreground">No downlines yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2">
            {downlines.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
              >
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                  {(d.display_name || "?")[0]}
                </div>
                <div>
                  <div className="text-sm font-medium">
                    {d.display_name || "Unnamed"}
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {d.user_id}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create modal */}
      {showCreate && (
        <CreateInvestModal
          onClose={() => setShowCreate(false)}
          onDone={fetch}
        />
      )}

      {/* Detail modal */}
      {showDetail && (
        <DetailModal
          inv={showDetail}
          onClose={() => setShowDetail(null)}
          onRefresh={fetch}
        />
      )}
    </div>
  );
}

// ============================================================
function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Landmark;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3 text-primary">
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground font-mono uppercase tracking-widest mt-1">
        {label}
      </div>
    </div>
  );
}

function InvCard({ inv, onView }: { inv: Investment; onView: () => void }) {
  const statusColors: Record<string, string> = {
    pending_admin: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    pending_super: "bg-orange-500/10 text-orange-400 border-orange-500/30",
    active: "bg-green-500/10 text-green-400 border-green-500/30",
    completed: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    rejected: "bg-destructive/10 text-destructive border-destructive/30",
  };
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="font-semibold">{inv.name}</div>
        <div className="flex items-center gap-3 text-xs mt-1">
          <span className="font-mono text-primary">
            ₹{inv.amount.toLocaleString()}
          </span>
          <span className="text-muted-foreground">
            {inv.monthly_return_pct}%/mo
          </span>
          <span className="text-accent text-xs">
            Reward: {inv.reward_pct != null ? `${inv.reward_pct}%` : "—"}
          </span>
          <span
            className={`inline-block text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border ${statusColors[inv.status]}`}
          >
            {inv.status.replace("_", " ")}
          </span>
        </div>
      </div>
      <button
        onClick={onView}
        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
      >
        <Eye className="w-4 h-4" />
      </button>
    </div>
  );
}

// ============================================================
function CreateInvestModal({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: () => void;
}) {
  const { profile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [amount, setAmount] = useState("");
  const [returnPct, setReturnPct] = useState("");
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    setSubmitting(true);
    try {
      const investment = await createInvestment({
        data: {
          callerId: profile.id,
          name,
          email,
          phone,
          pan,
          bankAccount,
          ifsc,
          amount: parseFloat(amount),
          monthlyReturnPct: parseFloat(returnPct),
        },
      });

      // Upload payment proof if provided
      if (paymentProofFile && investment?.id) {
        setUploading(true);
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            await uploadPaymentProof({
              data: {
                callerId: profile.id,
                investmentId: investment.id,
                fileBase64: reader.result as string,
                fileName: paymentProofFile.name,
                fileType: paymentProofFile.type,
              },
            });
          } catch (uploadErr) {
            console.error("Payment proof upload failed:", uploadErr);
            toast.warning(
              "Investment created, but payment proof upload failed.",
            );
          } finally {
            setUploading(false);
          }
        };
        reader.readAsDataURL(paymentProofFile);
      }

      toast.success("Investment created! Pending admin review.");
      onDone();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-lg shadow-magenta max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-6">New Investment</h3>
        <form onSubmit={handle} className="space-y-4">
          <F label="Investor Name" value={name} onChange={setName} required />
          <F label="Email" type="email" value={email} onChange={setEmail} />
          <F label="Phone" value={phone} onChange={setPhone} />
          <div className="grid grid-cols-2 gap-3">
            <F
              label="PAN"
              value={pan}
              onChange={(v) => setPan(v.toUpperCase())}
            />
            <F
              label="IFSC"
              value={ifsc}
              onChange={(v) => setIfsc(v.toUpperCase())}
            />
          </div>
          <F
            label="Bank A/C No"
            value={bankAccount}
            onChange={setBankAccount}
          />
          <div className="grid grid-cols-2 gap-3">
            <F
              label="Amount (₹)"
              type="number"
              value={amount}
              onChange={setAmount}
              required
            />
            <F
              label="Return %/mo"
              type="number"
              value={returnPct}
              onChange={setReturnPct}
              required
            />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Payment Screenshot
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPaymentProofFile(file);
                    const reader = new FileReader();
                    reader.onload = () =>
                      setPaymentProofPreview(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
            </div>
            {paymentProofPreview && (
              <div className="mt-2">
                <img
                  src={paymentProofPreview}
                  alt="Payment proof preview"
                  className="w-full max-h-40 object-contain rounded-lg border border-border"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPaymentProofFile(null);
                    setPaymentProofPreview(null);
                  }}
                  className="text-xs text-destructive mt-1 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow disabled:opacity-50"
          >
            {uploading
              ? "Uploading proof..."
              : submitting
                ? "Creating..."
                : "Submit for review"}
          </button>
        </form>
      </div>
    </div>
  );
}

function F({
  label,
  value,
  onChange,
  ...props
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <div>
      <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
        {label}
      </label>
      <input
        {...props}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
      />
    </div>
  );
}

// ============================================================
function DetailModal({
  inv,
  onClose,
  onRefresh,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  inv: any;
  onClose: () => void;
  onRefresh: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-lg shadow-magenta max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Investment Details</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted">
            ✕
          </button>
        </div>
        <div className="space-y-3 text-sm">
          <R label="Name" v={inv.name} />
          <R label="Email" v={inv.email} />
          <R label="Phone" v={inv.phone} />
          <R label="PAN" v={inv.pan} />
          <R label="Bank A/C" v={inv.bank_account} />
          <R label="IFSC" v={inv.ifsc} />
          <R label="Amount" v={`₹${(inv.amount || 0).toLocaleString()}`} />
          <R label="Monthly Return" v={`${inv.monthly_return_pct}%`} />
          <R label="Status" v={inv.status?.replace("_", " ")} />
          <R label="Start date" v={inv.start_date || "—"} />
          <R label="End date" v={inv.end_date || "—"} />

          {inv.payment_proof_url && (
            <>
              <hr className="border-border my-3" />
              <p className="font-bold text-primary">Payment Screenshot</p>
              <a
                href={inv.payment_proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={inv.payment_proof_url}
                  alt="Payment proof"
                  className="w-full max-h-60 object-contain rounded-lg border border-border hover:border-primary/50 transition-colors"
                />
              </a>
              <p className="text-[10px] text-muted-foreground">
                Click image to open full size
              </p>
            </>
          )}

          {inv.status === "active" && inv.dailyIncome != null && (
            <>
              <hr className="border-border my-3" />
              <p className="font-bold text-primary">Payout Tracker</p>
              <R
                label="Daily income"
                v={`₹${inv.dailyIncome?.toLocaleString()}`}
              />
              <R label="Days remaining" v={String(inv.remainingDays || 0)} />
              <R
                label="Remaining"
                v={`₹${(inv.remaining || 0).toLocaleString()}`}
              />
              <R
                label="Earned so far"
                v={`₹${(inv.totalEarnedSoFar || 0).toLocaleString()}`}
              />
              <R label="Months paid" v={`${inv.months_paid || 0} / 15`} />
              <div className="mt-4 p-4 rounded-xl bg-muted/50 border border-border">
                <p className="text-xs text-muted-foreground">
                  Total return:{" "}
                  <span className="text-primary font-bold">
                    ₹
                    {(
                      (inv.amount || 0) *
                      (inv.monthly_return_pct / 100) *
                      15
                    ).toLocaleString()}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Monthly: ₹
                  {(
                    (inv.amount || 0) *
                    (inv.monthly_return_pct / 100)
                  ).toLocaleString()}{" "}
                  × 15
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function R({ label, v }: { label: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{v || "—"}</span>
    </div>
  );
}

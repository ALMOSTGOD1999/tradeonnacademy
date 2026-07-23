import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import { getAdminCommissions } from "@/routes/api/commissions";
import { Landmark, Users, Wallet, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/commissions")({
  component: CommissionsPage,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Share = any;

function CommissionsPage() {
  const { profile } = useAuth();
  const [investments, setInvestments] = useState<{ id: string; name: string; amount: number; status: string }[]>([]);
  const [shares, setShares] = useState<Share[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterInv, setFilterInv] = useState("all");

  const fetch = useCallback(() => {
    if (!profile?.id) return;
    getAdminCommissions({ data: { callerId: profile.id } })
      .then(({ investments: invs, shares: shs }) => {
        setInvestments(invs);
        setShares(shs);
      })
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => setLoading(false));
  }, [profile?.id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const filteredShares =
    filterInv === "all"
      ? shares
      : shares.filter((s) => s.investment_id === filterInv);

  const totalCommissionPerMonth = filteredShares.reduce(
    (sum, s) => sum + (s.commission_per_month || 0),
    0,
  );
  const totalEarnedSoFar = filteredShares.reduce(
    (sum, s) => sum + (s.earned_so_far || 0),
    0,
  );
  const totalProjected = filteredShares.reduce(
    (sum, s) => sum + (s.commission_per_month || 0) * 15,
    0,
  );

  // Group by investment
  const byInvestment = new Map<string, Share[]>();
  for (const s of filteredShares) {
    const list = byInvestment.get(s.investment_id) || [];
    list.push(s);
    byInvestment.set(s.investment_id, list);
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Commissions</h2>
          <p className="text-sm text-muted-foreground">
            Reward distributions across investments
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterInv}
            onChange={(e) => setFilterInv(e.target.value)}
            className="px-3 py-2 rounded-lg bg-muted border border-border text-xs focus:border-primary focus:outline-none"
          >
            <option value="all">All investments</option>
            {investments.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.name} — ₹{inv.amount.toLocaleString()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={TrendingUp}
          label="Monthly commission"
          value={`₹${Math.round(totalCommissionPerMonth).toLocaleString()}`}
        />
        <StatCard
          icon={Wallet}
          label="Earned so far"
          value={`₹${Math.round(totalEarnedSoFar).toLocaleString()}`}
        />
        <StatCard
          icon={Landmark}
          label="15-month projected"
          value={`₹${Math.round(totalProjected).toLocaleString()}`}
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Loading...
        </div>
      ) : filteredShares.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <h3 className="font-bold mb-1">No commissions yet</h3>
          <p className="text-sm text-muted-foreground">
            Edit an investment to add reward shares.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(byInvestment.entries()).map(([invId, list]) => {
            const inv = investments.find((i) => i.id === invId);
            const invTotalMonth = list.reduce(
              (s, it) => s + (it.commission_per_month || 0),
              0,
            );
            const invTotalEarned = list.reduce(
              (s, it) => s + (it.earned_so_far || 0),
              0,
            );

            return (
              <div
                key={invId}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-bold">{inv?.name || "Investment"}</h3>
                    <p className="text-xs text-muted-foreground">
                      ₹{inv?.amount?.toLocaleString() || 0} ·{" "}
                      <span className="uppercase">{inv?.status?.replace("_", " ")}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-primary">
                      ₹{Math.round(invTotalMonth).toLocaleString()}/mo
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Earned ₹{Math.round(invTotalEarned).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left">
                        <th className="py-2 px-3 font-medium text-muted-foreground text-xs">
                          Recipient
                        </th>
                        <th className="py-2 px-3 font-medium text-muted-foreground text-xs">
                          %
                        </th>
                        <th className="py-2 px-3 font-medium text-muted-foreground text-xs">
                          /mo
                        </th>
                        <th className="py-2 px-3 font-medium text-muted-foreground text-xs">
                          Earned
                        </th>
                        <th className="py-2 px-3 font-medium text-muted-foreground text-xs">
                          TRD ID
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((s) => (
                        <tr
                          key={s.id}
                          className="border-b border-border/50"
                        >
                          <td className="py-2 px-3 font-medium">
                            {s.name}
                          </td>
                          <td className="py-2 px-3 text-primary font-mono text-xs">
                            {s.percentage}%
                          </td>
                          <td className="py-2 px-3 text-muted-foreground text-xs">
                            ₹{(s.commission_per_month || 0).toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-green-400 text-xs">
                            ₹{(s.earned_so_far || 0).toLocaleString()}
                          </td>
                          <td className="py-2 px-3 font-mono text-[10px] text-muted-foreground">
                            {s.user_id || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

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
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground font-mono uppercase tracking-widest mt-1">
        {label}
      </div>
    </div>
  );
}

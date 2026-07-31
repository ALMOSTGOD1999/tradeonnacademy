import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import {
  listUsers,
  createUser,
  addUser,
  getPendingUsers,
  approveUser,
  rejectUser,
  lookupTrdId,
} from "@/routes/api/admin";
import type { Profile } from "@/lib/supabase/types";
import {
  Users,
  ShieldCheck,
  Activity,
  UserPlus,
  ClipboardCheck,
  Clock,
  Plus,
  X,
  Copy,
  Check,
  Network,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { profile, realProfile, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [pending, setPending] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(() => {
    const callerId = realProfile?.id ?? profile?.id;
    if (!callerId) return;
    Promise.all([
      listUsers({ data: { callerId } }),
      isSuperAdmin
        ? getPendingUsers({ data: { callerId } })
        : Promise.resolve([]),
    ])
      .then(([all, pendingUsers]) => {
        setUsers(all);
        setPending(pendingUsers);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id, realProfile?.id, isSuperAdmin]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const adminCount = users.filter((u) => u.role === "admin").length;
  const activeUsers = users.filter(
    (u) => u.role === "user" && u.status === "active",
  ).length;

  const referralLink = profile?.user_id
    ? `${window.location.origin}/login?ref=${profile.user_id}`
    : "";

  const copyReferral = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">
            {isSuperAdmin ? "Super Admin" : "Admin"} Dashboard
          </h2>
          <p className="text-sm text-muted-foreground">
            {profile?.user_id && (
              <span className="font-mono text-primary">{profile.user_id}</span>
            )}{" "}
            — {profile?.display_name || profile?.email}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={copyReferral}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:border-primary text-sm font-medium transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-primary" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? "Copied!" : "Copy referral link"}
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow hover:shadow-magenta transition-all"
          >
            <Plus className="w-4 h-4" />
            {isSuperAdmin ? "Create Admin" : "Add User"}
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={Users}
          label="Total users"
          value={loading ? "..." : String(users.length)}
          color="text-primary"
        />
        <StatCard
          icon={ShieldCheck}
          label="Admins"
          value={loading ? "..." : String(adminCount)}
          color="text-accent"
        />
        {isSuperAdmin ? (
          <StatCard
            icon={Clock}
            label="Pending approvals"
            value={loading ? "..." : String(pending.length)}
            color="text-yellow-400"
          />
        ) : (
          <StatCard
            icon={Activity}
            label="Active users"
            value={loading ? "..." : String(activeUsers)}
            color="text-secondary"
          />
        )}
      </div>

      {/* Pending approvals (super admin only) */}
      {isSuperAdmin && pending.length > 0 && (
        <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6 mb-8">
          <h3 className="font-bold mb-4 flex items-center gap-2 text-yellow-400">
            <Clock className="w-4 h-4" />
            Pending approvals ({pending.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 px-3 font-medium text-muted-foreground">
                    User
                  </th>
                  <th className="py-2 px-3 font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="py-2 px-3 font-medium text-muted-foreground">
                    Under Admin
                  </th>
                  <th className="py-2 px-3 font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pending.map((p) => (
                  <tr key={p.id} className="border-b border-border/50">
                    <td className="py-3 px-3 font-medium">
                      {p.display_name || "Unnamed"}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-xs">
                      {p.email}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-mono text-xs text-primary">
                        {p.parent_user_id}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex gap-2">
                        <PendingButton
                          userId={p.id}
                          onAction={() => fetchData()}
                          action="approve"
                        />
                        <PendingButton
                          userId={p.id}
                          onAction={() => fetchData()}
                          action="reject"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User table */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <Network className="w-4 h-4 text-primary" />
          All users
        </h3>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Loading...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    TRD ID
                  </th>
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    User
                  </th>
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    Upline
                  </th>
                  <th className="py-3 px-3 font-medium text-muted-foreground">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 20).map((u) => (
                  <tr key={u.id} className="border-b border-border/50">
                    <td className="py-3 px-3">
                      <span className="font-mono text-xs text-primary">
                        {u.user_id || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium">
                        {u.display_name || "Unnamed"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {u.email ?? "—"}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-xs font-mono">
                      {u.parent_user_id || "—"}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create modal */}
      {showCreateModal && (
        <CreateModal
          isSuperAdmin={isSuperAdmin!}
          onClose={() => setShowCreateModal(false)}
          onDone={fetchData}
        />
      )}
    </div>
  );
}

// ============================================================
// Sub-components
// ============================================================

function CreateModal({
  isSuperAdmin,
  onClose,
  onDone,
}: {
  isSuperAdmin: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { profile, realProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [pan, setPan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Super admin only:
  const [role, setRole] = useState<"admin" | "user">("admin");
  const [parentTrdId, setParentTrdId] = useState(
    profile?.user_id || "TRD000001",
  );
  const [parentName, setParentName] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  // Debounced TRD ID lookup
  useEffect(() => {
    if (!isSuperAdmin || parentTrdId.length < 3) {
      setParentName(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLookingUp(true);
      try {
        const result = await lookupTrdId({ data: { trdId: parentTrdId } });
        setParentName(result?.display_name ?? null);
      } catch {
        setParentName(null);
      } finally {
        setLookingUp(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [parentTrdId, isSuperAdmin]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const callerId = realProfile?.id ?? profile?.id;
    if (!callerId) return;
    setSubmitting(true);
    try {
      const fields = {
        email,
        password,
        displayName: name,
        phone,
        bankAccount,
        ifsc,
        pan,
        investment: "",
      };
      if (isSuperAdmin) {
        const result = await createUser({
          data: {
            callerId,
            ...fields,
            role,
            parentUserId: parentTrdId || profile?.user_id || "TRD000001",
          },
        });
        toast.success(
          `${role === "admin" ? "Admin" : "User"} created! TRD ID: ${result.trdId}`,
        );
      } else {
        const result = await addUser({
          data: { callerId, ...fields },
        });
        toast.success(
          `User created! TRD ID: ${result.trdId}. Pending super admin approval.`,
        );
      }
      onDone();
      onClose();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 w-full max-w-md shadow-magenta max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">
            {isSuperAdmin ? "Create User" : "Add User"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Role toggle (super admin only) */}
          {isSuperAdmin && (
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
                Role
              </label>
              <div className="flex gap-1 p-1 rounded-xl bg-muted border border-border">
                {(["admin", "user"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold uppercase tracking-wider transition-colors ${
                      role === r
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
              placeholder="john@trades.com"
            />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
              placeholder="Min 8 characters"
            />
          </div>
          {/* Parent TRD ID (super admin only) */}
          {isSuperAdmin && (
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
                Parent TRD ID
              </label>
              <input
                type="text"
                required
                value={parentTrdId}
                onChange={(e) => setParentTrdId(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm font-mono"
                placeholder="TRD000001"
              />
              {lookingUp && (
                <p className="text-xs text-muted-foreground mt-1">
                  Looking up...
                </p>
              )}
              {parentName && !lookingUp && (
                <p className="text-xs text-primary mt-1">✓ {parentName}</p>
              )}
              {!parentName && !lookingUp && parentTrdId.length >= 3 && (
                <p className="text-xs text-destructive mt-1">
                  TRD ID not found
                </p>
              )}
            </div>
          )}
          {/* Extra fields */}
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
              placeholder="+91 9876543210"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
                Bank A/C No
              </label>
              <input
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm"
                placeholder="1234567890"
              />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
                IFSC
              </label>
              <input
                type="text"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm font-mono"
                placeholder="SBIN0001234"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1 block">
              PAN
            </label>
            <input
              type="text"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm font-mono"
              placeholder="ABCDE1234F"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-glow hover:shadow-magenta transition-all disabled:opacity-50"
          >
            {submitting ? (
              <span className="w-4 h-4 inline-block border-2 border-background border-t-transparent rounded-full animate-spin" />
            ) : isSuperAdmin ? (
              `Create ${role}`
            ) : (
              "Add User (pending approval)"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function PendingButton({
  userId,
  action,
  onAction,
}: {
  userId: string;
  action: "approve" | "reject";
  onAction: () => void;
}) {
  const { profile, realProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    const callerId = realProfile?.id ?? profile?.id;
    if (!callerId) return;
    setLoading(true);
    try {
      if (action === "approve") {
        await approveUser({
          data: { callerId, targetUserId: userId },
        });
        toast.success("User approved!");
      } else {
        await rejectUser({
          data: { callerId, targetUserId: userId },
        });
        toast.success("User rejected and removed.");
      }
      onAction();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handle}
      disabled={loading}
      className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50 ${
        action === "approve"
          ? "bg-primary/10 text-primary hover:bg-primary/20"
          : "bg-destructive/10 text-destructive hover:bg-destructive/20"
      }`}
    >
      {loading ? "..." : action === "approve" ? "Approve" : "Reject"}
    </button>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div
        className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3 ${color}`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground font-mono uppercase tracking-widest mt-1">
        {label}
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    super_admin: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    admin: "bg-primary/10 text-primary border-primary/30",
    user: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={`inline-block text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border ${colors[role] || colors.user}`}
    >
      {role === "super_admin" ? "Super Admin" : role}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "bg-green-500/10 text-green-400 border-green-500/30",
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    suspended: "bg-destructive/10 text-destructive border-destructive/30",
  };
  return (
    <span
      className={`inline-block text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border ${colors[status] || colors.pending}`}
    >
      {status}
    </span>
  );
}

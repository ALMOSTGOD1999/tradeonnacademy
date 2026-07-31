import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import { listUsers, updateUserRole, deleteUser } from "@/routes/api/admin";
import type { Profile, UserRole } from "@/lib/supabase/types";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const navigate = useNavigate();
  const {
    profile: currentUser,
    realProfile,
    refreshProfile,
    isSuperAdmin,
    startImpersonating,
  } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filter, setFilter] = useState<UserRole | "all">("all");
  const [search, setSearch] = useState("");

  const fetchUsers = useCallback(() => {
    if (!currentUser?.id) return;
    listUsers({ data: { callerId: realProfile?.id ?? currentUser.id } })
      .then(setUsers)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [currentUser?.id, realProfile?.id]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (!currentUser) return;
    setUpdating(userId);
    try {
      await updateUserRole({
        data: {
          userId,
          role: newRole,
          callerId: realProfile?.id ?? currentUser.id,
        },
      });
      toast.success(`Role updated to "${newRole}"`);
      fetchUsers();
      refreshProfile();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (userId: string, key: string) => {
    if (!currentUser || !key) return;
    setDeleting(userId);
    try {
      await deleteUser({
        data: {
          callerId: realProfile?.id ?? currentUser.id,
          targetUserId: userId,
          masterKey: key,
        },
      });
      toast.success("User deleted");
      fetchUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setDeleting(null);
    }
  };

  const filtered = users.filter((u) => {
    if (filter !== "all" && u.role !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        u.display_name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.user_id?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Loading users...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">User management</h2>
          <p className="text-sm text-muted-foreground">
            {users.length} total ·{" "}
            {users.filter((u) => u.status === "pending").length} pending ·{" "}
            {users.filter((u) => u.role === "admin").length} admins
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name, email, or TRD ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm w-full sm:w-64"
        />
        <div className="flex gap-1 p-1 rounded-xl bg-muted border border-border">
          {(["all", "super_admin", "admin", "user"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                filter === r
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r === "all" ? "All" : r === "super_admin" ? "Super" : r}
            </button>
          ))}
        </div>
      </div>

      {/* User table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  TRD ID
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  User
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Email
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Role
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Status
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Upline
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Change role
                </th>
                <th className="py-4 px-3 text-left font-medium text-muted-foreground">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const isSuperAdmin = currentUser?.role === "super_admin";

                  return (
                    <tr
                      key={u.id}
                      className={`border-b border-border/50 ${
                        isSelf ? "bg-primary/5" : ""
                      }`}
                    >
                      <td className="py-3 px-3">
                        <span className="font-mono text-xs text-primary">
                          {u.user_id || "—"}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {u.display_name || "Unnamed"}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] uppercase tracking-widest font-mono text-primary">
                              you
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-muted-foreground text-xs">
                        {u.email ?? "—"}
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
                      <td className="py-3 px-3">
                        {isSuperAdmin && !isSelf && (
                          <>
                            <button
                              onClick={async () => {
                                try {
                                  await startImpersonating(u);
                                  if (u.role === "user") {
                                    navigate({ to: "/dashboard" });
                                  }
                                } catch (err) {
                                  toast.error(
                                    err instanceof Error
                                      ? err.message
                                      : "Failed to impersonate",
                                  );
                                }
                              }}
                              className="text-xs px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 mr-1"
                            >
                              Login as
                            </button>
                            <button
                              onClick={() => {
                                const key = prompt(
                                  "Enter master key to delete:",
                                );
                                if (key) handleDelete(u.id, key);
                              }}
                              disabled={deleting === u.id}
                              className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive hover:bg-destructive/20"
                            >
                              {deleting === u.id ? "..." : "Delete"}
                            </button>
                          </>
                        )}
                        {!isSuperAdmin ? (
                          <span className="text-xs text-muted-foreground italic">
                            Only super admins
                          </span>
                        ) : isSelf ? (
                          <span className="text-xs text-muted-foreground italic">
                            Cannot change own role
                          </span>
                        ) : (
                          <select
                            value={u.role}
                            disabled={updating === u.id}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value as UserRole)
                            }
                            className="text-xs px-3 py-1.5 rounded-lg bg-muted border border-border focus:border-primary focus:outline-none cursor-pointer"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        )}
                        {updating === u.id && (
                          <span className="ml-2 inline-block w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        )}
                      </td>
                      <td className="py-3 px-3 text-muted-foreground text-xs">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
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

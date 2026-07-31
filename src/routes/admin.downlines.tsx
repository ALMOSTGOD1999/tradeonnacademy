import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState } from "react";
import { getDownlines } from "@/routes/api/admin";
import type { Profile } from "@/lib/supabase/types";
import { Network, ChevronRight, User } from "lucide-react";

export const Route = createFileRoute("/admin/downlines")({
  component: DownlinesPage,
});

function DownlinesPage() {
  const { profile } = useAuth();
  const [downlines, setDownlines] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    getDownlines({ data: { callerId: profile.id } })
      .then(setDownlines)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [profile?.id]);

  // Build tree: direct children and grandchildren
  const direct = downlines.filter((d) => d.parent_user_id === profile?.user_id);
  const grandChildren = downlines.filter(
    (d) => d.parent_user_id !== profile?.user_id,
  );

  // Map grandchildren to their parent TRD ID
  const childrenByParent = new Map<string, Profile[]>();
  for (const gc of grandChildren) {
    const list = childrenByParent.get(gc.parent_user_id!) || [];
    list.push(gc);
    childrenByParent.set(gc.parent_user_id!, list);
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Loading tree...
        </div>
      </div>
    );
  }

  const levelLabel =
    profile?.role === "super_admin"
      ? "Admins"
      : profile?.role === "admin"
        ? "Users"
        : "Downlines";

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-1">Your Downlines</h2>
        <p className="text-sm text-muted-foreground">
          You can see everyone below you in the tree. Uplines are hidden by
          design.
        </p>
        {profile?.user_id && (
          <p className="text-xs font-mono text-primary mt-1">
            Your ID: {profile.user_id}
          </p>
        )}
      </div>

      {direct.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Network className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-bold mb-2">No downlines yet</h3>
          <p className="text-sm text-muted-foreground">
            {profile?.role === "admin"
              ? 'Use the "Add User" button on the Dashboard to start building your network.'
              : profile?.role === "super_admin"
                ? 'Use the "Create Admin" button on the Dashboard to add admins.'
                : "Your admin hasn't added anyone yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4">
            {direct.length} direct {levelLabel.toLowerCase()}
          </p>

          {direct.map((d) => {
            const subs = childrenByParent.get(d.user_id) || [];
            return (
              <TreeNode
                key={d.id}
                person={d}
                children={subs}
                showGrandchildren={profile?.role === "super_admin"}
              />
            );
          })}
        </div>
      )}

      {/* Stats summary */}
      {direct.length > 0 && (
        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-bold mb-4">Tree stats</h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">
                Direct {levelLabel}:
              </span>{" "}
              <span className="font-bold">{direct.length}</span>
            </div>
            {profile?.role === "super_admin" && (
              <div>
                <span className="text-muted-foreground">Total users:</span>{" "}
                <span className="font-bold">{grandChildren.length}</span>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Active:</span>{" "}
              <span className="font-bold">
                {downlines.filter((d) => d.status === "active").length}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Pending:</span>{" "}
              <span className="font-bold">
                {downlines.filter((d) => d.status === "pending").length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TreeNode({
  person,
  children,
  showGrandchildren,
}: {
  person: Profile;
  children: Profile[];
  showGrandchildren: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Parent row */}
      <div className="flex items-center gap-4 p-4 bg-muted/30 flex-wrap">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
          <User className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">
            {person.display_name || "Unnamed"}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-mono text-primary">{person.user_id}</span>
            <StatusBadge status={person.status} />
            <RoleBadge role={person.role} />
          </div>
        </div>
        <div className="basis-full sm:basis-auto flex items-center justify-between gap-3 pl-14 sm:pl-0 sm:block sm:text-right text-xs text-muted-foreground">
          <div>{children.length} below</div>
          <div className="truncate min-w-0">{person.email}</div>
        </div>
      </div>

      {/* Children rows */}
      {showGrandchildren && children.length > 0 && (
        <div className="border-t border-border">
          {children.map((child) => (
            <div
              key={child.id}
              className="flex items-center gap-3 p-3 pl-8 border-b border-border/50 last:border-0 flex-wrap"
            >
              <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground font-bold text-xs shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">
                  {child.display_name || "Unnamed"}
                </span>
                <span className="ml-2 font-mono text-xs text-primary">
                  {child.user_id}
                </span>
              </div>
              <StatusBadge status={child.status} />
            </div>
          ))}
        </div>
      )}
    </div>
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

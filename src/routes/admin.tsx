import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { ProfileModal } from "@/components/ProfileModal";
import {
  LayoutDashboard,
  Users,
  Network,
  Landmark,
  ShieldCheck,
  ArrowLeft,
  LogOut,
  UserCircle,
  Wallet,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin · Tradeonn Academy" },
      { name: "description", content: "Admin dashboard for Tradeonn Academy." },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const {
    user,
    profile,
    loading,
    isAdmin,
    signOut,
    impersonatingProfile,
    stopImpersonating,
  } = useAuth();

  const [showProfile, setShowProfile] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Impersonation banner — visible even on access-denied screens so the
          impersonator can always exit */}
      {impersonatingProfile && (
        <div className="bg-yellow-500/20 border-b border-yellow-500/50 px-4 py-2 text-center text-sm">
          <span className="text-yellow-400">
            Viewing as{" "}
            {impersonatingProfile.display_name || impersonatingProfile.email} (
            {impersonatingProfile.user_id})
          </span>
          <button
            onClick={stopImpersonating}
            className="ml-4 text-xs px-3 py-1 rounded bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
          >
            Exit view
          </button>
        </div>
      )}

      {!user ? (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="max-w-md text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-destructive mb-4" />
            <h1 className="text-2xl font-bold">Access denied</h1>
            <p className="mt-2 text-muted-foreground">
              You must be logged in to access this page.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold"
            >
              Go to login <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : !isAdmin ? (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="max-w-md text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-destructive mb-4" />
            <h1 className="text-2xl font-bold">Access denied</h1>
            <p className="mt-2 text-muted-foreground">
              You do not have permission to access the admin panel. Only admins
              and super admins are allowed.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold"
            >
              Back home <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Admin top bar */}
          <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
              <div className="flex items-center gap-6">
                <Link
                  to="/"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Back to site</span>
                </Link>
                <h1 className="font-bold text-lg">
                  Admin<span className="text-primary">.</span>
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowProfile(true)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  <UserCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Profile</span>
                </button>
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                  {profile?.role === "super_admin" ? "Super Admin" : "Admin"}
                </span>
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {user.email}
                </span>
                <button
                  onClick={signOut}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </div>
            </div>

            {/* Sub-nav */}
            <nav className="max-w-7xl mx-auto px-3 pb-2 flex gap-1 overflow-x-auto scrollbar-none">
              <Link
                to="/admin"
                activeProps={{ className: "bg-muted text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <Link
                to="/admin/users"
                activeProps={{ className: "bg-muted text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Users className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Users</span>
              </Link>
              <Link
                to="/admin/downlines"
                activeProps={{ className: "bg-muted text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Network className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Downlines</span>
              </Link>
              <Link
                to="/admin/investments"
                activeProps={{ className: "bg-muted text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Landmark className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Investments</span>
              </Link>
              <Link
                to="/admin/commissions"
                activeProps={{ className: "bg-muted text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Wallet className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Commissions</span>
              </Link>
            </nav>
          </header>

          <main>
            <Outlet />
          </main>

          {/* Profile edit modal */}
          {showProfile && (
            <ProfileModal onClose={() => setShowProfile(false)} />
          )}
        </>
      )}
    </div>
  );
}

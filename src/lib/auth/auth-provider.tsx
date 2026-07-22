import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { UserRole, Profile } from "@/lib/supabase/types";

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  impersonatingProfile: Profile | null;
  startImpersonating: (targetProfile: Profile) => void;
  stopImpersonating: () => void;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error?: string; role?: UserRole }>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    referralUserId?: string,
    extraFields?: {
      phone?: string;
      bankAccount?: string;
      ifsc?: string;
      pan?: string;
      investment?: string;
    },
  ) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isActive: boolean;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [impersonatingProfile, setImpersonatingProfile] =
    useState<Profile | null>(null);

  const supabase = createClient();

  const fetchProfile = useCallback(
    async (userId: string): Promise<Profile | null> => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      return data;
    },
    [supabase],
  );

  const refreshProfile = useCallback(async () => {
    const {
      data: { session: currentSession },
    } = await supabase.auth.getSession();
    if (currentSession?.user) {
      const p = await fetchProfile(currentSession.user.id);
      setProfile(p);
    }
  }, [supabase, fetchProfile]);

  // Initialize auth state
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      if (initialSession?.user) {
        fetchProfile(initialSession.user.id).then(setProfile);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        const p = await fetchProfile(newSession.user.id);
        setProfile(p);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, fetchProfile]);

  const signIn = async (email: string, password: string) => {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: error.message };

    // Fetch profile to get role
    let role: UserRole | undefined;
    if (authData.user) {
      const p = await fetchProfile(authData.user.id);
      if (p) {
        setProfile(p);
        role = p.role;
      }
    }
    return { role };
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
    referralUserId?: string,
    extraFields?: {
      phone?: string;
      bankAccount?: string;
      ifsc?: string;
      pan?: string;
      investment?: string;
    },
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });

    if (error) return { error: error.message };

    // Create the profile row (pending until approved by super admin)
    if (data.user) {
      // Generate TRD ID for new signups
      let trdId = "";
      for (let i = 0; i < 5; i++) {
        const digits = Array.from({ length: 6 }, () =>
          Math.floor(Math.random() * 10),
        ).join("");
        trdId = `TRD${digits}`;
        const { data: existing } = await supabase
          .from("profiles")
          .select("user_id")
          .eq("user_id", trdId)
          .maybeSingle();
        if (!existing) break;
      }

      // Check if referred by super admin — then make them admin
      let role = "user";
      if (referralUserId === "TRD000001") {
        role = "admin";
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from("profiles").upsert({
        id: data.user.id,
        user_id: trdId,
        display_name: displayName,
        email,
        phone: extraFields?.phone || null,
        bank_account: extraFields?.bankAccount || null,
        ifsc: extraFields?.ifsc || null,
        pan: extraFields?.pan || null,
        investment: extraFields?.investment
          ? parseFloat(extraFields.investment)
          : null,
        role,
        status: "pending",
        parent_user_id: referralUserId || null,
        depth: referralUserId ? 2 : 0,
      });
    }

    return {};
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const role: UserRole = impersonatingProfile?.role || profile?.role || "user";

  const displayProfile = impersonatingProfile || profile;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile: displayProfile,
        loading,
        impersonatingProfile,
        startImpersonating: (p) => setImpersonatingProfile(p),
        stopImpersonating: () => setImpersonatingProfile(null),
        signIn,
        signUp,
        signOut,
        refreshProfile,
        isAdmin: role === "admin" || role === "super_admin",
        isSuperAdmin: role === "super_admin",
        isActive: displayProfile?.status === "active",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}

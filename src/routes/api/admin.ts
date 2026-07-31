import { createServerFn } from "@tanstack/react-start";
import { createServerSupabase } from "@/lib/supabase/server";
import type { UserRole, UserStatus } from "@/lib/supabase/types";

// ============================================================
// Helpers
// ============================================================

/** Generate a unique TRD user ID (TRD + 6 random digits). */
function generateUserId(): string {
  const digits = Array.from({ length: 6 }, () =>
    Math.floor(Math.random() * 10),
  ).join("");
  return `TRD${digits}`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type SupabaseClient = any;
/* eslint-enable @typescript-eslint/no-explicit-any */

async function getProfile(supabase: SupabaseClient, id: string) {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

// ============================================================
// listUsers — all profiles (admin+ only)
// ============================================================

export const listUsers = createServerFn({ method: "GET" })
  .validator((data: { callerId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || (caller.role !== "super_admin" && caller.role !== "admin")) {
      throw new Error("Only admins can list users.");
    }

    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to list users: ${error.message}`);

    return profiles ?? [];
  });

// ============================================================
// logActivity — record admin action
// ============================================================

async function logActivity(
  supabase: SupabaseClient,
  data: {
    actorId: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId?: string;
    targetName?: string;
    details?: string;
  },
) {
  try {
    await supabase.from("activity_logs").insert({
      actor_id: data.actorId,
      actor_role: data.actorRole,
      action: data.action,
      target_type: data.targetType,
      target_id: data.targetId || null,
      target_name: data.targetName || null,
      details: data.details || null,
    });
  } catch {
    // silently fail — logging should not break business logic
  }
}

// ============================================================
// updateUserRole
// ============================================================

export const updateUserRole = createServerFn({ method: "POST" })
  .validator(
    (data: { userId: string; role: UserRole; callerId: string }) => data,
  )
  .handler(async ({ data }) => {
    const { userId, role, callerId } = data;
    if (userId === callerId)
      throw new Error("You cannot change your own role.");

    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admins can change roles.");
    }

    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", userId);

    if (error) throw new Error(`Failed to update role: ${error.message}`);

    return { success: true };
  });

// ============================================================
// createUser — super admin creates admin or user under any parent
// ============================================================

export const createUser = createServerFn({ method: "POST" })
  .validator(
    (data: {
      callerId: string;
      email: string;
      password: string;
      displayName: string;
      phone: string;
      bankAccount: string;
      ifsc: string;
      pan: string;
      investment: string;
      role: "admin" | "user";
      parentUserId: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const {
      callerId,
      email,
      password,
      displayName,
      phone,
      bankAccount,
      ifsc,
      pan,
      investment,
      role,
      parentUserId,
    } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    // Verify caller is super admin
    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can create users.");
    }

    // Verify parent exists
    const { data: parent } = await supabase
      .from("profiles")
      .select("user_id, depth")
      .eq("user_id", parentUserId)
      .single();

    if (!parent) {
      throw new Error(`Parent TRD ID "${parentUserId}" not found.`);
    }

    // Create auth user
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName },
      });

    if (authError) throw new Error(`Auth error: ${authError.message}`);
    const newUserId = authData.user.id;

    // Generate unique TRD ID
    let userId = generateUserId();
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (!existing) break;
      userId = generateUserId();
    }

    const isAdmin = role === "admin";

    // Create profile
    const { error: profileError } = await supabase.from("profiles").insert({
      id: newUserId,
      user_id: userId,
      display_name: displayName,
      email,
      phone,
      bank_account: bankAccount,
      ifsc,
      pan,
      investment: investment ? parseFloat(investment) : null,
      role,
      status: isAdmin ? "active" : "pending",
      parent_user_id: parentUserId,
      depth: parent.depth + 1,
      approved_by: isAdmin ? callerId : null,
      approved_at: isAdmin ? new Date().toISOString() : null,
    });

    if (profileError) throw new Error(`Profile error: ${profileError.message}`);

    return { success: true, userId: newUserId, trdId: userId };
  });

// ============================================================
// addUser — admin adds a user below them (pending approval)
// ============================================================

export const addUser = createServerFn({ method: "POST" })
  .validator(
    (data: {
      callerId: string;
      email: string;
      password: string;
      displayName: string;
      phone: string;
      bankAccount: string;
      ifsc: string;
      pan: string;
      investment: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const {
      callerId,
      email,
      password,
      displayName,
      phone,
      bankAccount,
      ifsc,
      pan,
      investment,
    } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    // Verify caller is an admin
    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "admin") {
      throw new Error("Only admins can add users.");
    }

    // Create auth user
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName },
      });

    if (authError) throw new Error(`Auth error: ${authError.message}`);
    const newUserId = authData.user.id;

    // Generate unique TRD ID
    let userId = generateUserId();
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();
      if (!existing) break;
      userId = generateUserId();
    }

    // Create profile — status=pending until super admin approves
    const { error: profileError } = await supabase.from("profiles").insert({
      id: newUserId,
      user_id: userId,
      display_name: displayName,
      email,
      phone,
      bank_account: bankAccount,
      ifsc,
      pan,
      investment: investment ? parseFloat(investment) : null,
      role: "user",
      status: "pending",
      parent_user_id: caller.user_id,
      depth: caller.depth + 1,
    });

    if (profileError) throw new Error(`Profile error: ${profileError.message}`);

    return { success: true, userId: newUserId, trdId: userId };
  });

// ============================================================
// approveUser — super admin approves a pending user
// ============================================================

export const approveUser = createServerFn({ method: "POST" })
  .validator((data: { callerId: string; targetUserId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId, targetUserId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can approve users.");
    }

    const target = await getProfile(supabase, targetUserId);
    if (!target) throw new Error("User not found.");
    if (target.status !== "pending") throw new Error("User is not pending.");

    const { error } = await supabase
      .from("profiles")
      .update({
        status: "active",
        approved_by: callerId,
        approved_at: new Date().toISOString(),
      })
      .eq("id", targetUserId);

    if (error) throw new Error(`Failed to approve: ${error.message}`);
    return { success: true };
  });

// ============================================================
// rejectUser — super admin rejects (deletes) a pending user
// ============================================================

export const rejectUser = createServerFn({ method: "POST" })
  .validator((data: { callerId: string; targetUserId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId, targetUserId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can reject users.");
    }

    const target = await getProfile(supabase, targetUserId);
    if (!target) throw new Error("User not found.");
    if (target.status !== "pending") throw new Error("User is not pending.");

    // Delete auth user + profile (cascades)
    const { error } = await supabase.auth.admin.deleteUser(targetUserId);
    if (error) throw new Error(`Failed to reject: ${error.message}`);

    return { success: true };
  });

// ============================================================
// getPendingUsers — super admin lists all pending users
// ============================================================

export const getPendingUsers = createServerFn({ method: "GET" })
  .validator((data: { callerId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can view pending users.");
    }

    const { data: pending, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to list: ${error.message}`);
    return pending ?? [];
  });

// ============================================================
// getDownlines — get users below the caller
// ============================================================

export const getDownlines = createServerFn({ method: "GET" })
  .validator((data: { callerId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller) throw new Error("User not found.");

    // Get all users whose parent_user_id matches caller's user_id
    const { data: direct, error: directError } = await supabase
      .from("profiles")
      .select("*")
      .eq("parent_user_id", caller.user_id)
      .order("created_at", { ascending: false });

    if (directError) throw new Error(`Failed: ${directError.message}`);

    // Also fetch second-level downlines (for super admin viewing user tree)
    let allDownlines = [...(direct ?? [])];

    // For super admin or admin, show one more level
    if (caller.role === "super_admin") {
      const childIds = allDownlines.map(
        (d) => (d as { user_id: string }).user_id,
      );
      if (childIds.length > 0) {
        const { data: grandchildren } = await supabase
          .from("profiles")
          .select("*")
          .in("parent_user_id", childIds)
          .order("created_at", { ascending: false });
        if (grandchildren) allDownlines = [...allDownlines, ...grandchildren];
      }
    }

    return allDownlines;
  });

// ============================================================
// lookupTrdId — get display_name for a given TRD user_id
// ============================================================

export const lookupTrdId = createServerFn({ method: "GET" })
  .validator((data: { trdId: string }) => data)
  .handler(async ({ data }) => {
    const { trdId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, user_id")
      .eq("user_id", trdId.toUpperCase())
      .single();

    if (!profile) return null;
    return profile as { display_name: string | null; user_id: string };
  });

// ============================================================
// searchUsers — search profiles by name or TRD ID
// ============================================================

export const searchUsers = createServerFn({ method: "GET" })
  .validator((data: { callerId: string; query: string }) => data)
  .handler(async ({ data }) => {
    const { callerId, query } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || (caller.role !== "super_admin" && caller.role !== "admin")) {
      throw new Error("Only admins can search users.");
    }

    const cleanQuery = query.trim();
    if (!cleanQuery) return [];

    const isTrd = cleanQuery.toUpperCase().startsWith("TRD");

    let dbQuery = supabase
      .from("profiles")
      .select("id, display_name, user_id, email, role")
      .limit(8);

    if (isTrd) {
      dbQuery = dbQuery.ilike("user_id", `${cleanQuery}%`);
    } else {
      dbQuery = dbQuery.ilike("display_name", `%${cleanQuery}%`);
    }

    const { data: results, error } = await dbQuery;

    if (error) throw new Error(`Failed to search: ${error.message}`);
    return results ?? [];
  });

// ============================================================
// impersonateUser — super admin mints a one-time login token for a target
// ============================================================

export const impersonateUser = createServerFn({ method: "POST" })
  .validator((data: { callerId: string; targetUserId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId, targetUserId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can impersonate users.");
    }

    const target = await getProfile(supabase, targetUserId);
    if (!target || !target.email) {
      throw new Error("Target user not found.");
    }

    const { data: linkData, error } = await supabase.auth.admin.generateLink({
      type: "magiclink",
      email: target.email,
    });
    if (error || !linkData) {
      throw new Error(
        `Failed to create impersonation link: ${error?.message ?? "unknown"}`,
      );
    }

    // action_link looks like .../verify?token=<raw>&type=magiclink&redirect_to=...
    const params = new URL(linkData.action_link).searchParams;
    const token = params.get("token");
    const tokenHash = params.get("token_hash");
    if (!token && !tokenHash) {
      throw new Error("Failed to create impersonation token.");
    }

    return { token, tokenHash, email: target.email };
  });

// ============================================================
// deleteUser — super admin deletes user (master key: cryptoisascam)
// ============================================================

export const deleteUser = createServerFn({ method: "POST" })
  .validator(
    (data: { callerId: string; targetUserId: string; masterKey: string }) =>
      data,
  )
  .handler(async ({ data }) => {
    const { callerId, targetUserId, masterKey } = data;

    if (masterKey !== "cryptoisascam") {
      throw new Error("Invalid master key");
    }

    const supabase = createServerSupabase() as SupabaseClient;

    const caller = await getProfile(supabase, callerId);
    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can delete users");
    }

    if (targetUserId === callerId) {
      throw new Error("Cannot delete yourself");
    }

    const { error } = await supabase.auth.admin.deleteUser(targetUserId);
    if (error) throw new Error(error.message);

    return { success: true };
  });

import { createServerFn } from "@tanstack/react-start";
import { createServerSupabase } from "@/lib/supabase/server";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SupabaseClient = any;
/* eslint-enable @typescript-eslint/no-explicit-any */

// ============================================================
// getRewardShares — list all shares for an investment
// ============================================================

export const getRewardShares = createServerFn({ method: "GET" })
  .validator((d: { investmentId: string }) => d)
  .handler(async ({ data }) => {
    const supabase = createServerSupabase() as SupabaseClient;
    const { data: shares } = await supabase
      .from("reward_shares")
      .select("*")
      .eq("investment_id", data.investmentId)
      .order("created_at", { ascending: true });
    return shares ?? [];
  });

// ============================================================
// saveRewardShares — admin saves/replaces reward shares
// ============================================================

export const saveRewardShares = createServerFn({ method: "POST" })
  .validator(
    (d: {
      callerId: string;
      investmentId: string;
      shares: {
        id?: string;
        user_id?: string | null;
        name: string;
        percentage: number;
      }[];
    }) => d,
  )
  .handler(async ({ data }) => {
    const { callerId, investmentId, shares } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    // Verify caller is admin/super admin of this investment
    const { data: inv } = await supabase
      .from("investments")
      .select("admin_id, approved_by")
      .eq("id", investmentId)
      .single();

    if (!inv) throw new Error("Investment not found");
    if (
      inv.admin_id !== callerId &&
      inv.approved_by !== callerId &&
      inv.created_by !== callerId
    ) {
      throw new Error("Not authorized");
    }

    // Delete existing shares and re-insert
    await supabase
      .from("reward_shares")
      .delete()
      .eq("investment_id", investmentId);

    const inserts = shares.map((s) => ({
      investment_id: investmentId,
      user_id: s.user_id || null,
      name: s.name,
      percentage: s.percentage,
    }));

    const { error } = await supabase.from("reward_shares").insert(inserts);
    if (error) throw new Error(error.message);

    return { success: true };
  });

// ============================================================
// getMyCommissions — get all commissions for current user
// ============================================================

export const getMyCommissions = createServerFn({ method: "GET" })
  .validator((d: { userId: string; userTrdId: string }) => d)
  .handler(async ({ data }) => {
    const { userId, userTrdId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    // Find reward shares matching this user (by UUID or TRD ID)
    const { data: shares } = await supabase
      .from("reward_shares")
      .select("*")
      .or(`user_id.eq.${userId},user_id.eq.${userTrdId}`)
      .order("created_at");

    if (!shares || shares.length === 0) return [];

    // Fetch linked investments
    const investmentIds = [...new Set(shares.map((s) => s.investment_id))];
    const { data: investments } = await supabase
      .from("investments")
      .select("*")
      .in("id", investmentIds);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invMap = new Map<string, any>(
      (investments || []).map((inv) => [inv.id, inv]),
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return shares.map((s) => {
      const inv = invMap.get(s.investment_id) || ({} as any);
      const commissionPerMonth = (inv.amount || 0) * (s.percentage / 100);
      const totalCommission = commissionPerMonth * 15;

      return {
        ...s,
        investment_name: inv.name || "",
        investment_amount: inv.amount || 0,
        investment_status: inv.status || "",
        commission_per_month: Math.round(commissionPerMonth * 100) / 100,
        total_commission: Math.round(totalCommission * 100) / 100,
        months_paid: inv.months_paid || 0,
        earned_so_far:
          Math.round(commissionPerMonth * (inv.months_paid || 0) * 100) / 100,
      };
    });
  });

// ============================================================
// getAdminCommissions — admin/super_admin views all reward shares
// ============================================================

export const getAdminCommissions = createServerFn({ method: "GET" })
  .validator((d: { callerId: string }) => d)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .single();

    if (!caller || (caller.role !== "admin" && caller.role !== "super_admin")) {
      throw new Error("Only admins can view commissions.");
    }

    // Fetch all investments this admin manages or created
    let invQuery = supabase.from("investments").select("*");
    if (caller.role === "admin") {
      invQuery = invQuery.or(
        `admin_id.eq.${callerId},created_by.eq.${callerId}`,
      );
    }
    const { data: investments, error: invError } = await invQuery.order(
      "created_at",
      { ascending: false },
    );

    if (invError) throw new Error(`Failed: ${invError.message}`);
    if (!investments || investments.length === 0)
      return { investments: [], shares: [] };

    const investmentIds = investments.map((i) => i.id);

    // Fetch all reward shares for those investments
    const { data: shares, error: shareError } = await supabase
      .from("reward_shares")
      .select("*")
      .in("investment_id", investmentIds)
      .order("created_at", { ascending: true });

    if (shareError) throw new Error(`Failed: ${shareError.message}`);

    // Calculate derived values
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invMap = new Map<string, any>(investments.map((i) => [i.id, i]));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const enrichedShares = (shares || []).map((s: any) => {
      const inv = invMap.get(s.investment_id) || {};
      const commissionPerMonth = (inv.amount || 0) * (s.percentage / 100);
      return {
        ...s,
        investment_name: inv.name || "",
        investment_amount: inv.amount || 0,
        investment_status: inv.status || "",
        commission_per_month: Math.round(commissionPerMonth * 100) / 100,
        months_paid: inv.months_paid || 0,
        earned_so_far:
          Math.round(commissionPerMonth * (inv.months_paid || 0) * 100) / 100,
      };
    });

    return { investments, shares: enrichedShares };
  });

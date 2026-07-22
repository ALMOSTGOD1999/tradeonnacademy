import { createServerFn } from "@tanstack/react-start";
import { createServerSupabase } from "@/lib/supabase/server";
import type { InvestmentStatus } from "@/lib/supabase/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SupabaseClient = any;
/* eslint-enable @typescript-eslint/no-explicit-any */

// ============================================================
// listInvestments — returns investments based on role
// ============================================================

export const listInvestments = createServerFn({ method: "GET" })
  .validator((data: { callerId: string }) => data)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role, user_id")
      .eq("id", callerId)
      .single();

    let query = supabase.from("investments").select("*");

    if (caller.role === "super_admin") {
      // super admin sees all
    } else if (caller.role === "admin") {
      // admin sees their own investments
      query = query.eq("admin_id", callerId);
    } else {
      // user sees investments they created OR are the investor of
      query = query.or(`investor_id.eq.${callerId},created_by.eq.${callerId}`);
    }

    const { data: investments, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) throw new Error(`Failed to list investments: ${error.message}`);
    return investments ?? [];
  });

// ============================================================
// createInvestment — user or admin creates an investment
// ============================================================

export const createInvestment = createServerFn({ method: "POST" })
  .validator(
    (d: {
      callerId: string;
      name: string;
      email: string;
      phone: string;
      pan: string;
      bankAccount: string;
      ifsc: string;
      amount: number;
      monthlyReturnPct: number;
      investorId?: string; // if different from caller
    }) => d,
  )
  .handler(async ({ data }) => {
    const {
      callerId,
      name,
      email,
      phone,
      pan,
      bankAccount,
      ifsc,
      amount,
      monthlyReturnPct,
      investorId,
    } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", callerId)
      .single();

    if (!caller) throw new Error("User not found.");

    // If investorId provided and different from caller, verify the investor exists
    let effectiveInvestorId = callerId;
    if (investorId && investorId !== callerId) {
      const { data: investor } = await supabase
        .from("profiles")
        .select("id, parent_user_id")
        .eq("id", investorId)
        .single();
      if (investor) effectiveInvestorId = investorId;
    }

    // Find admin: if caller is admin, they manage themselves; if user, find parent admin
    let adminId = effectiveInvestorId;
    if (caller.role === "user" || effectiveInvestorId !== callerId) {
      // Find the admin by following parent_user_id chain
      const { data: parent } = await supabase
        .from("profiles")
        .select("id, role, parent_user_id")
        .eq("user_id", caller.parent_user_id)
        .single();

      if (parent && parent.role === "admin") {
        adminId = parent.id;
      } else if (parent) {
        // go one level up to find admin
        const { data: grandParent } = await supabase
          .from("profiles")
          .select("id")
          .eq("user_id", parent.parent_user_id)
          .single();
        if (grandParent) adminId = grandParent.id;
      }
    }

    const monthlyReturn = amount * (monthlyReturnPct / 100);
    const totalReturn = monthlyReturn * 15;

    const isSuperAdmin = caller.role === "super_admin";

    const { data: investment, error } = await supabase
      .from("investments")
      .insert({
        investor_id: effectiveInvestorId,
        created_by: callerId,
        admin_id: adminId,
        name,
        email,
        phone,
        pan,
        bank_account: bankAccount,
        ifsc,
        amount,
        monthly_return_pct: monthlyReturnPct,
        status: isSuperAdmin ? "pending_super" : "pending_admin",
        remaining: totalReturn,
        total_paid: 0,
        months_paid: 0,
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to create investment: ${error.message}`);
    return investment;
  });

// ============================================================
// updateInvestment — admin edits & sets reward %
// ============================================================

export const updateInvestment = createServerFn({ method: "POST" })
  .validator(
    (d: {
      callerId: string;
      investmentId: string;
      updates: {
        name?: string;
        email?: string;
        phone?: string;
        pan?: string;
        bankAccount?: string;
        ifsc?: string;
        amount?: number;
        monthlyReturnPct?: number;
        rewardPct?: number;
        submitToSuper?: boolean;
      };
    }) => d,
  )
  .handler(async ({ data }) => {
    const { callerId, investmentId, updates } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: inv } = await supabase
      .from("investments")
      .select("*")
      .eq("id", investmentId)
      .single();

    if (!inv) throw new Error("Investment not found.");
    if (inv.admin_id !== callerId && inv.approved_by !== callerId) {
      throw new Error("Only the managing admin or super admin can edit.");
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const patch: any = {};
    if (updates.name !== undefined) patch.name = updates.name;
    if (updates.email !== undefined) patch.email = updates.email;
    if (updates.phone !== undefined) patch.phone = updates.phone;
    if (updates.pan !== undefined) patch.pan = updates.pan;
    if (updates.bankAccount !== undefined)
      patch.bank_account = updates.bankAccount;
    if (updates.ifsc !== undefined) patch.ifsc = updates.ifsc;
    if (updates.amount !== undefined) {
      patch.amount = updates.amount;
      if (inv.monthly_return_pct != null) {
        const mr = updates.amount * (inv.monthly_return_pct / 100);
        patch.remaining = mr * (15 - inv.months_paid);
      }
    }
    if (updates.monthlyReturnPct !== undefined) {
      patch.monthly_return_pct = updates.monthlyReturnPct;
      const mr =
        (updates.amount ?? inv.amount) * (updates.monthlyReturnPct / 100);
      patch.remaining = mr * (15 - inv.months_paid);
    }
    if (updates.rewardPct !== undefined) patch.reward_pct = updates.rewardPct;
    if (updates.submitToSuper) {
      patch.status = "pending_super";
    }
    patch.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from("investments")
      .update(patch)
      .eq("id", investmentId);

    if (error) throw new Error(`Failed: ${error.message}`);
    return { success: true };
  });

// ============================================================
// approveInvestment — super admin approves
// ============================================================

export const approveInvestment = createServerFn({ method: "POST" })
  .validator((d: { callerId: string; investmentId: string }) => d)
  .handler(async ({ data }) => {
    const { callerId, investmentId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .single();

    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can approve.");
    }

    // Start from day after tomorrow
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() + 2);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 15);

    const { error } = await supabase
      .from("investments")
      .update({
        status: "active",
        approved_by: callerId,
        approved_at: new Date().toISOString(),
        start_date: start.toISOString().split("T")[0],
        end_date: end.toISOString().split("T")[0],
        updated_at: new Date().toISOString(),
      })
      .eq("id", investmentId);

    if (error) throw new Error(`Failed: ${error.message}`);
    return { success: true };
  });

// ============================================================
// rejectInvestment — super admin rejects
// ============================================================

export const rejectInvestment = createServerFn({ method: "POST" })
  .validator((d: { callerId: string; investmentId: string }) => d)
  .handler(async ({ data }) => {
    const { callerId, investmentId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .single();

    if (!caller || caller.role !== "super_admin") {
      throw new Error("Only super admin can reject.");
    }

    const { error } = await supabase
      .from("investments")
      .update({ status: "rejected", updated_at: new Date().toISOString() })
      .eq("id", investmentId);

    if (error) throw new Error(`Failed: ${error.message}`);
    return { success: true };
  });

// ============================================================
// getInvestmentDetail — single investment with payout info
// ============================================================

export const getInvestmentDetail = createServerFn({ method: "GET" })
  .validator((d: { investmentId: string }) => d)
  .handler(async ({ data }) => {
    const { investmentId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: investment } = await supabase
      .from("investments")
      .select("*")
      .eq("id", investmentId)
      .single();

    if (!investment) throw new Error("Investment not found.");

    // Calculate daily income and remaining days
    const now = new Date();
    const startDate = investment.start_date
      ? new Date(investment.start_date)
      : null;
    const endDate = investment.end_date ? new Date(investment.end_date) : null;

    let dailyIncome = 0;
    let remainingDays = 0;
    let totalEarnedSoFar = 0;

    if (startDate && endDate && investment.status === "active") {
      const monthlyReturn =
        investment.amount * (investment.monthly_return_pct / 100);

      // Days elapsed since start (only count if start is in the past)
      const effectiveStart = startDate > now ? startDate : now;
      const effectiveEnd = endDate;
      const msPerDay = 86400000;
      remainingDays = Math.max(
        0,
        Math.ceil(
          (effectiveEnd.getTime() - effectiveStart.getTime()) / msPerDay,
        ),
      );

      // Calculate earned so far
      const daysSinceStart = Math.max(
        0,
        Math.ceil((now.getTime() - startDate.getTime()) / msPerDay),
      );

      // Days in current month for daily calc
      const daysInMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
      ).getDate();
      dailyIncome = monthlyReturn / daysInMonth;

      totalEarnedSoFar = Math.min(
        investment.total_paid +
          dailyIncome * Math.min(daysSinceStart, remainingDays),
        investment.amount * (investment.monthly_return_pct / 100) * 15,
      );
    }

    return {
      ...investment,
      dailyIncome: Math.round(dailyIncome * 100) / 100,
      remainingDays,
      totalEarnedSoFar: Math.round(totalEarnedSoFar * 100) / 100,
    };
  });

import { createServerFn } from "@tanstack/react-start";
import { createServerSupabase } from "@/lib/supabase/server";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SupabaseClient = any;
/* eslint-enable @typescript-eslint/no-explicit-any */

// ============================================================
// createBooking — public endpoint, no auth required
// ============================================================

export const createBooking = createServerFn({ method: "POST" })
  .validator(
    (d: {
      fullName: string;
      email: string;
      phone?: string;
      serviceType: string;
      preferredDate?: string;
      preferredTime?: string;
      message?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const supabase = createServerSupabase() as SupabaseClient;
    const { data: booking, error } = await supabase
      .from("bookings")
      .insert({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone || null,
        service_type: data.serviceType,
        preferred_date: data.preferredDate || null,
        preferred_time: data.preferredTime || null,
        message: data.message || null,
        status: "pending",
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to create booking: ${error.message}`);
    return booking;
  });

// ============================================================
// listBookings — admin-only, lists all bookings
// ============================================================

export const listBookings = createServerFn({ method: "GET" })
  .validator((d: { callerId: string }) => d)
  .handler(async ({ data }) => {
    const { callerId } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .single();

    if (
      !caller ||
      (caller.role !== "admin" && caller.role !== "super_admin")
    ) {
      throw new Error("Only admins can view bookings.");
    }

    const { data: bookings, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to list bookings: ${error.message}`);
    return bookings ?? [];
  });

// ============================================================
// updateBookingStatus — admin-only
// ============================================================

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator(
    (d: {
      callerId: string;
      bookingId: string;
      status: "pending" | "confirmed" | "completed" | "cancelled";
    }) => d,
  )
  .handler(async ({ data }) => {
    const { callerId, bookingId, status } = data;
    const supabase = createServerSupabase() as SupabaseClient;

    const { data: caller } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", callerId)
      .single();

    if (
      !caller ||
      (caller.role !== "admin" && caller.role !== "super_admin")
    ) {
      throw new Error("Only admins can update bookings.");
    }

    const { error } = await supabase
      .from("bookings")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", bookingId);

    if (error) throw new Error(`Failed to update booking: ${error.message}`);
    return { success: true };
  });

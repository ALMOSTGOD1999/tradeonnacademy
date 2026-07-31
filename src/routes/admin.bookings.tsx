import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/auth-provider";
import { useEffect, useState, useCallback } from "react";
import { listBookings, updateBookingStatus } from "@/routes/api/bookings";
import { CalendarDays, Mail, Phone, Clock, MessageSquare } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/bookings")({
  component: BookingsPage,
});

interface Booking {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  service_type: string;
  preferred_date: string | null;
  preferred_time: string | null;
  message: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-green-500/20 text-green-400 border-green-500/40",
  },
  completed: {
    label: "Completed",
    className: "bg-blue-500/20 text-blue-400 border-blue-500/40",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-500/20 text-red-400 border-red-500/40",
  },
};

function BookingsPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchBookings = useCallback(() => {
    if (!profile?.id) return;
    listBookings({ data: { callerId: profile.id } })
      .then((data) => setBookings(data as Booking[]))
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : "Failed to load");
      })
      .finally(() => setLoading(false));
  }, [profile?.id]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatus = async (
    bookingId: string,
    status: "confirmed" | "completed" | "cancelled",
  ) => {
    if (!profile?.id) return;
    try {
      await updateBookingStatus({
        data: { callerId: profile.id, bookingId, status },
      });
      toast.success(`Booking ${status}`);
      fetchBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    }
  };

  const filtered =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  const serviceLabels: Record<string, string> = {
    consultation: "Free Consultation",
    trading_course: "Trading Course",
    demat_account: "Demat Account Opening",
    advisory: "Advisory Services",
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Bookings</h2>
          <p className="text-sm text-muted-foreground">
            Manage consultation and service bookings
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-muted border border-border text-xs focus:border-primary focus:outline-none"
          >
            <option value="all">All ({bookings.length})</option>
            {Object.entries(statusConfig).map(([key, cfg]) => {
              const count = bookings.filter((b) => b.status === key).length;
              return (
                <option key={key} value={key}>
                  {cfg.label} ({count})
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Loading...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <h3 className="font-bold mb-1">No bookings yet</h3>
          <p className="text-sm text-muted-foreground">
            Bookings submitted from the landing page will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const cfg = statusConfig[booking.status] || statusConfig.pending;
            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg">{booking.full_name}</h3>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.className}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">
                      {serviceLabels[booking.service_type] ||
                        booking.service_type}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {booking.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleStatus(booking.id, "confirmed")}
                          className="px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 border border-green-500/40 text-xs font-medium hover:bg-green-500/30 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleStatus(booking.id, "cancelled")}
                          className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/40 text-xs font-medium hover:bg-red-500/30 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {booking.status === "confirmed" && (
                      <button
                        onClick={() => handleStatus(booking.id, "completed")}
                        className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/40 text-xs font-medium hover:bg-blue-500/30 transition-colors"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span>{booking.email}</span>
                  </div>
                  {booking.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4 flex-shrink-0" />
                      <span>{booking.phone}</span>
                    </div>
                  )}
                  {booking.preferred_date && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CalendarDays className="w-4 h-4 flex-shrink-0" />
                      <span>{booking.preferred_date}</span>
                    </div>
                  )}
                  {booking.preferred_time && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4 flex-shrink-0" />
                      <span>{booking.preferred_time}</span>
                    </div>
                  )}
                </div>

                {booking.message && (
                  <div className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                    <MessageSquare className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p>{booking.message}</p>
                  </div>
                )}

                <div className="mt-3 text-[10px] text-muted-foreground font-mono">
                  Created {new Date(booking.created_at).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type UserRole = "super_admin" | "admin" | "user";
export type UserStatus = "pending" | "active" | "suspended";
export type InvestmentStatus =
  "pending_admin" | "pending_super" | "active" | "completed" | "rejected";

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  bank_account: string | null;
  ifsc: string | null;
  pan: string | null;
  investment: number | null;
  role: UserRole;
  status: UserStatus;
  parent_user_id: string | null;
  depth: number;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface Investment {
  id: string;
  investor_id: string; // profiles.id
  created_by: string; // profiles.id
  admin_id: string; // profiles.id — the admin managing this
  name: string;
  email: string | null;
  phone: string | null;
  pan: string | null;
  bank_account: string | null;
  ifsc: string | null;
  amount: number;
  monthly_return_pct: number; // e.g. 10 = 10%
  reward_pct: number | null; // set by admin
  payment_proof_url: string | null;
  status: InvestmentStatus;
  approved_by: string | null;
  approved_at: string | null;
  start_date: string | null; // day after tomorrow from approval
  end_date: string | null; // start + 15 months
  months_paid: number; // how many monthly payouts done
  total_paid: number;
  remaining: number;
  created_at: string;
  updated_at: string;
  // joined fields
  investor?: Profile;
  admin?: Profile;
}

export interface Payout {
  id: string;
  investment_id: string;
  user_id: string;
  amount: number;
  days_covered: number | null;
  period_start: string | null;
  period_end: string | null;
  month_number: number | null;
  status: "pending" | "paid";
  paid_at: string | null;
  created_at: string;
}

export interface RewardShare {
  id: string;
  investment_id: string;
  user_id: string | null; // TRD user ID or null
  name: string;
  percentage: number;
  created_at: string;
}

export interface Booking {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  service_type: string;
  preferred_date: string | null;
  preferred_time: string | null;
  message: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          user_id?: string;
          display_name?: string | null;
          email?: string | null;
          phone?: string | null;
          bank_account?: string | null;
          ifsc?: string | null;
          pan?: string | null;
          investment?: number | null;
          role?: UserRole;
          status?: UserStatus;
          parent_user_id?: string | null;
          depth?: number;
          approved_by?: string | null;
          approved_at?: string | null;
        };
        Update: {
          user_id?: string;
          display_name?: string | null;
          email?: string | null;
          phone?: string | null;
          bank_account?: string | null;
          ifsc?: string | null;
          pan?: string | null;
          investment?: number | null;
          role?: UserRole;
          status?: UserStatus;
          parent_user_id?: string | null;
          depth?: number;
          approved_by?: string | null;
          approved_at?: string | null;
        };
        Relationships: [];
      };
      investments: {
        Row: Investment;
        Insert: {
          id?: string;
          investor_id: string;
          created_by: string;
          admin_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          pan?: string | null;
          bank_account?: string | null;
          ifsc?: string | null;
          amount: number;
          monthly_return_pct: number;
          reward_pct?: number | null;
          payment_proof_url?: string | null;
          status?: InvestmentStatus;
          approved_by?: string | null;
          approved_at?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          months_paid?: number;
          total_paid?: number;
          remaining?: number;
        };
        Update: {
          name?: string;
          email?: string | null;
          phone?: string | null;
          pan?: string | null;
          bank_account?: string | null;
          ifsc?: string | null;
          amount?: number;
          monthly_return_pct?: number;
          reward_pct?: number | null;
          payment_proof_url?: string | null;
          status?: InvestmentStatus;
          approved_by?: string | null;
          approved_at?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          months_paid?: number;
          total_paid?: number;
          remaining?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      payouts: {
        Row: Payout;
        Insert: {
          id?: string;
          investment_id: string;
          user_id: string;
          amount: number;
          days_covered?: number | null;
          period_start?: string | null;
          period_end?: string | null;
          month_number?: number | null;
          status?: "pending" | "paid";
          paid_at?: string | null;
        };
        Update: {
          amount?: number;
          status?: "pending" | "paid";
          paid_at?: string | null;
        };
        Relationships: [];
      };
      reward_shares: {
        Row: RewardShare;
        Insert: {
          investment_id: string;
          user_id?: string | null;
          name: string;
          percentage: number;
        };
        Update: {
          user_id?: string | null;
          name?: string;
          percentage?: number;
        };
        Relationships: [];
      };
      bookings: {
        Row: Booking;
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone?: string | null;
          service_type?: string;
          preferred_date?: string | null;
          preferred_time?: string | null;
          message?: string | null;
          status?: string;
        };
        Update: {
          full_name?: string;
          email?: string;
          phone?: string | null;
          service_type?: string;
          preferred_date?: string | null;
          preferred_time?: string | null;
          message?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

-- ============================================================
-- Tradeonn Academy — Supabase Database Setup (MLM Tree)
-- ============================================================
-- Run this in the Supabase SQL Editor.
-- ============================================================

-- 1. Drop old table (if migrating)
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 2. Create the profiles table
CREATE TABLE public.profiles (
  id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id        TEXT UNIQUE NOT NULL,          -- TRD000001, TRD482917, ...
  display_name   TEXT,
  email          TEXT,
  phone          TEXT,
  bank_account   TEXT,
  ifsc           TEXT,
  pan            TEXT,
  investment     NUMERIC,
  role           TEXT NOT NULL DEFAULT 'user'
    CHECK (role IN ('super_admin', 'admin', 'user')),
  status         TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'suspended')),
  parent_user_id TEXT,                          -- parent's TRD user_id
  depth          INT NOT NULL DEFAULT 0,
  approved_by    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at    TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 4. Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, email, role, status)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'display_name',
    NEW.email,
    'user',
    'pending'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 5. Seed the super admin
--    Email:    dipgoswami79@gmail.com
--    Password: Tradeonnn@1979
--    TRD ID:   TRD000001
-- ============================================================

DO $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'dipgoswami79@gmail.com';

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'dipgoswami79@gmail.com',
      crypt('Tradeonnn@1979', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"display_name":"Dip Goswami"}',
      now(), now(), '', '', '', ''
    );
  END IF;

  INSERT INTO public.profiles (
    id, user_id, display_name, email, role, status,
    parent_user_id, depth, approved_by, approved_at
  ) VALUES (
    v_user_id, 'TRD000001', 'Dip Goswami', 'dipgoswami79@gmail.com',
    'super_admin', 'active', NULL, 0, v_user_id, now()
  )
  ON CONFLICT (id) DO UPDATE SET
    user_id = 'TRD000001',
    role = 'super_admin',
    status = 'active',
    parent_user_id = NULL,
    depth = 0;

  RAISE NOTICE 'Super admin ready. ID: %, TRD: TRD000001', v_user_id;
END $$;

-- ============================================================
-- 6. Investments table
-- ============================================================

CREATE TABLE IF NOT EXISTS public.investments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investor_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_by        UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  admin_id          UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  email             TEXT,
  phone             TEXT,
  pan               TEXT,
  bank_account      TEXT,
  ifsc              TEXT,
  amount            NUMERIC NOT NULL,
  monthly_return_pct NUMERIC NOT NULL,
  reward_pct        NUMERIC,
  payment_proof_url TEXT,
  status            TEXT DEFAULT 'pending_admin'
    CHECK (status IN ('pending_admin','pending_super','active','completed','rejected')),
  approved_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at       TIMESTAMPTZ,
  start_date        DATE,
  end_date          DATE,
  months_paid       INT DEFAULT 0,
  total_paid        NUMERIC DEFAULT 0,
  remaining         NUMERIC DEFAULT 0,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Investments viewable by involved users"
  ON public.investments FOR SELECT
  USING (
    auth.uid() = investor_id OR
    auth.uid() = admin_id OR
    auth.uid() = created_by OR
    auth.uid() = approved_by OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
  );

-- 7. Payouts table

CREATE TABLE IF NOT EXISTS public.payouts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id   UUID REFERENCES public.investments(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount          NUMERIC NOT NULL,
  days_covered    INT,
  period_start    DATE,
  period_end      DATE,
  month_number    INT,
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','paid')),
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Payouts viewable by involved users"
  ON public.payouts FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
  );

-- 8. Reward shares (commission distribution)

CREATE TABLE IF NOT EXISTS public.reward_shares (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id   UUID REFERENCES public.investments(id) ON DELETE CASCADE,
  user_id         TEXT,  -- TRD ID or null for non-registered people
  name            TEXT NOT NULL,
  percentage      NUMERIC NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.reward_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reward shares viewable by involved users"
  ON public.reward_shares FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin'))
  );

-- ============================================================
-- 9. Bookings table
-- ============================================================

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  service_type TEXT NOT NULL DEFAULT 'consultation',
  preferred_date DATE,
  preferred_time TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view bookings"
  ON public.bookings FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

CREATE POLICY "Admins can update bookings"
  ON public.bookings FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
  );

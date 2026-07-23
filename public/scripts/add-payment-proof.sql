-- ============================================================
-- Migration: Add payment_proof_url to investments table
-- Run this in Supabase SQL Editor
-- ============================================================

-- Add payment proof URL column
ALTER TABLE public.investments
  ADD COLUMN IF NOT EXISTS payment_proof_url TEXT;

-- Create storage bucket for payment proofs
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to payment-proofs bucket
CREATE POLICY "Authenticated users can upload payment proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'payment-proofs'
);

-- Allow public read access to payment proofs
CREATE POLICY "Public read access for payment proofs"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'payment-proofs'
);

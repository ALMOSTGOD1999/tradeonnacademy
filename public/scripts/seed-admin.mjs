#!/usr/bin/env node

/**
 * Seed script to create the admin user in Supabase.
 *
 * Creates a user with:
 *   Email:    dipgoswami79@gmail.com
 *   Password: Tradeonn@1979
 *
 * Usage:
 *   1. Make sure .env has VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
 *   2. Run: node scripts/seed-admin.mjs
 *
 * ALTERNATIVE - Apply the SQL migration directly:
 *   1. Go to: https://supabase.com/dashboard/project/diawmbgurkfodnwanquu/sql/new
 *   2. Paste contents of: supabase/migrations/20260428104729_2bdd46d4-0408-44df-a9c0-67b2fd424641.sql
 *   3. Click "Run"
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env
function loadEnv() {
  try {
    const envPath = resolve(__dirname, '..', '.env');
    const content = readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i === -1) continue;
      let k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      process.env[k] = v;
    }
    console.log('✅ Loaded .env');
  } catch (e) {
    console.error('❌ Cannot load .env:', e.message);
    process.exit(1);
  }
}

loadEnv();

const URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;

if (!URL || !KEY) {
  console.error('❌ Missing Supabase env vars in .env');
  process.exit(1);
}

const EMAIL = 'dipgoswami79@gmail.com';
const PASSWORD = 'Tradeonn@1979';

console.log(`🔍 Checking if "${EMAIL}" already exists...`);

// Try to sign in first
const loginRes = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': KEY,
  },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});

const loginData = await loginRes.json();

if (loginRes.ok && loginData?.user) {
  console.log(`\n✅ User already exists and password is correct!\n`);
  console.log(`   User ID: ${loginData.user.id}`);
  console.log(`   You can now sign in with:`);
  console.log(`   Email:    ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}\n`);
  process.exit(0);
}

if (loginData?.error && loginData.error !== 'Invalid login credentials') {
  console.log(`   Note: ${loginData.error}\n`);
} else {
  console.log(`   User not found or password incorrect. Signing up...`);
}

// Sign up
console.log(`📝 Creating user "${EMAIL}"...`);

const signupRes = await fetch(`${URL}/auth/v1/signup`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': KEY,
  },
  body: JSON.stringify({
    email: EMAIL,
    password: PASSWORD,
    data: { full_name: 'TradeOnn Admin' },
  }),
});

const signupData = await signupRes.json();

if (signupRes.ok) {
  console.log(`\n✅ User created successfully!\n`);
  console.log(`   User ID: ${signupData?.user?.id || 'unknown'}`);
  console.log(`   Session: ${signupData?.access_token ? 'Active' : 'Inactive'}\n`);

  if (!signupData?.access_token) {
    console.log(`   ⚠️  Email confirmation may be required.`);
    console.log(`   Check Supabase Dashboard → Authentication → Users`);
    console.log(`   and confirm the email if needed.\n`);
  }

  console.log(`   You can now sign in with:`);
  console.log(`   Email:    ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}\n`);

  // Try to set role directly via SQL (this will fail if current user is not admin)
  // The user will need to apply the migration separately to get admin role
} else {
  console.log(`\n❌ Failed: ${signupData?.error_description || signupData?.msg || JSON.stringify(signupData)}\n`);
  console.log('---');
  console.log('💡 Alternative: Apply the migration directly in Supabase Dashboard:\n');
  console.log('   1. Go to: https://supabase.com/dashboard/project/diawmbgurkfodnwanquu/sql/new');
  console.log('   2. Copy and paste the contents of:');
  console.log('      supabase/migrations/20260428104729_2bdd46d4-0408-44df-a9c0-67b2fd424641.sql');
  console.log('   3. Click "Run"\n');
}

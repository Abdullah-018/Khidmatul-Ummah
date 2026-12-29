# খিদমাতুল উম্মাহ (Khidmatul Ummah Foundation) — International Charity Platform

Modern multi-page, bilingual (`বাংলা` / `English`) charity foundation website and secure role-based admin platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Key Features
- **Bilingual Public Portal (`BN` / `EN`)**: Home, About & Constitution (`/about`), Campaigns (`/campaigns`), Donation & Receipt Verification (`/donate`), Financial Transparency (`/transparency`), Zakat/Hijri/Library Tools (`/tools`), and Contact/Volunteer (`/contact`).
- **Secure Admin Control Panel (`/admin` & `/admin/login`)**: Protected by Supabase Auth + PostgreSQL Row Level Security (`admin_users`), supporting Projects, Donations Verification, Private Donor CRM, Private Beneficiary Database with vulnerability priority scoring, Financial Reports (PDF), Library, Shura Council, Inbox, and Audit Logs.
- **Legacy Archive**: Previous static HTML/JS demo files are safely preserved in `_legacy_static/`.

## Getting Started
1. Configure `.env.local` from `.env.example` and apply `supabase/schema.sql` (see `SUPABASE_SETUP.md`).
2. Run locally:
   ```bash
   npm install
   npm run dev
   ```
3. Build for production (Vercel-ready):
   ```bash
   npm run typecheck
   npm run build
   ```

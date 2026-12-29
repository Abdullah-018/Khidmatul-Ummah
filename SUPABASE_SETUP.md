# Khidmatul Ummah — Production Setup Guide (Next.js + Supabase + Vercel)

## 1. Environment Variables (`.env.local` / Vercel Dashboard)
Copy `.env.example` to `.env.local` and fill in your active Supabase project keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
NEXT_PUBLIC_SITE_URL=https://khidmatul-ummah.vercel.app
```

> **Security Note:** Never commit `.env.local` or `SUPABASE_SERVICE_ROLE_KEY` to Git, and never hardcode admin passwords in source files.

## 2. Database & Row Level Security (RLS)
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and execute the entire contents of `supabase/schema.sql`.
3. Create **Public Storage Buckets** (Dashboard → Storage → New Bucket):
   - `project-images` (Public)
   - `qr-codes` (Public)
   - `book-covers` (Public)
   - `shura-photos` (Public)
   - `financial-reports` (Public)

## 3. Create Your Secure Admin User (RBAC)
1. Go to Supabase Dashboard → **Authentication → Users → Add User**.
2. Enter your real admin email (e.g., `admin@khidmatulummah.org`) and a strong new password (rotate any previously shared password).
3. Copy the newly created user's **UUID** (`id`), then run this SQL in the SQL Editor:

```sql
insert into public.admin_users (id, email, full_name, role, active)
values ('PASTE_USER_UUID_HERE', 'admin@khidmatulummah.org', 'Central Admin', 'super_admin', true)
on conflict (id) do update set active = true, role = 'super_admin';
```

## 4. Local Development & Deployment
```bash
npm install
npm run dev
```

Push to GitHub and connect the repository in **Vercel** with the same environment variables configured under **Project Settings → Environment Variables**.

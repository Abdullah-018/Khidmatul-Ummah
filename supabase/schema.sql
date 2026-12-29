-- Khidmatul Ummah International Charity Platform - Production Relational Schema
-- Run this in Supabase SQL Editor. Designed with strict Row Level Security (RLS).

create extension if not exists pgcrypto;

-- 1. Admin Users (Role-Based Access Control linked to Supabase Auth)
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default 'Administrator',
  role text not null default 'editor' check (role in ('super_admin', 'treasurer', 'editor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and active = true
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and active = true and role = 'super_admin'
  );
$$;

drop policy if exists "Admins can view own or all admin profiles" on public.admin_users;
create policy "Admins can view own or all admin profiles"
on public.admin_users for select
to authenticated
using (id = auth.uid() or public.is_active_admin());

drop policy if exists "Super admin manages admin users" on public.admin_users;
create policy "Super admin manages admin users"
on public.admin_users for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

-- 2. Projects & Campaigns
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  type text not null check (type in ('completed', 'upcoming')),
  status text not null default 'published' check (status in ('published', 'draft')),
  title_bn text not null,
  title_en text not null default '',
  short_bn text not null default '',
  short_en text not null default '',
  details_bn text not null default '',
  details_en text not null default '',
  date date,
  location_bn text not null default '',
  location_en text not null default '',
  expense numeric not null default 0,
  target numeric not null default 0,
  raised numeric not null default 0,
  jimmadar_bn text not null default '',
  jimmadar_en text not null default '',
  featured_image text not null default '',
  video_url text not null default '',
  beneficiaries_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public reads published projects" on public.projects;
create policy "Public reads published projects"
on public.projects for select
to anon, authenticated
using (status = 'published' or public.is_active_admin());

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
on public.projects for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 3. Donation Accounts (bKash, Nagad, Bank, Online Gateway)
create table if not exists public.donation_accounts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('bkash', 'nagad', 'bank', 'card')),
  label_bn text not null,
  label_en text not null default '',
  account_number text not null,
  holder_bn text not null,
  holder_en text not null default '',
  instruction_bn text not null default '',
  instruction_en text not null default '',
  gateway_url text not null default '',
  qr_image text not null default '',
  active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

alter table public.donation_accounts enable row level security;

drop policy if exists "Public reads active donation accounts" on public.donation_accounts;
create policy "Public reads active donation accounts"
on public.donation_accounts for select
to anon, authenticated
using (active = true or public.is_active_admin());

drop policy if exists "Admins manage donation accounts" on public.donation_accounts;
create policy "Admins manage donation accounts"
on public.donation_accounts for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 4. Donations (Public Insert Only; Admin Read/Update/Delete)
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  receipt_no text unique not null,
  project_id uuid references public.projects(id) on delete set null,
  donor_name text not null,
  mobile text not null,
  email text not null default '',
  address text not null default '',
  fund text not null,
  frequency text not null default 'one_time' check (frequency in ('one_time', 'monthly')),
  amount numeric not null check (amount > 0),
  payment_method text not null default '',
  account_number text not null default '',
  account_holder text not null default '',
  transaction_id text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Verified', 'Approved', 'Cancelled')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.donations add column if not exists project_id uuid references public.projects(id) on delete set null;
alter table public.donations add column if not exists frequency text not null default 'one_time';

alter table public.donations enable row level security;

drop policy if exists "Public can submit pending donations" on public.donations;
create policy "Public can submit pending donations"
on public.donations for insert
to anon, authenticated
with check (status = 'Pending' and amount > 0);

drop policy if exists "Admins manage donations" on public.donations;
create policy "Admins manage donations"
on public.donations for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 5. Donors CRM (Strictly Private to Active Admins)
create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text not null default '',
  email text not null default '',
  address text not null default '',
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  note text not null default '',
  source text not null default 'website',
  total_amount numeric not null default 0,
  total_donations integer not null default 0,
  last_donation_date timestamptz,
  created_at timestamptz not null default now()
);

alter table public.donors enable row level security;

drop policy if exists "Admins only donors" on public.donors;
create policy "Admins only donors"
on public.donors for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 6. Beneficiaries Database (Strictly Private to Active Admins)
create table if not exists public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  guardian_name text not null default '',
  mobile text not null default '',
  area text not null default '',
  address text not null default '',
  category text not null default 'সাধারণ অসহায়',
  verification_status text not null default 'নতুন',
  family_members integer not null default 1,
  earning_members integer not null default 0,
  monthly_income numeric not null default 0,
  previous_aid_count integer not null default 0,
  has_debt boolean not null default false,
  has_illness boolean not null default false,
  has_disability boolean not null default false,
  needs text[] not null default '{}',
  priority_score integer not null default 0,
  notes text not null default '',
  last_aid_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.beneficiaries enable row level security;

drop policy if exists "Admins only beneficiaries" on public.beneficiaries;
create policy "Admins only beneficiaries"
on public.beneficiaries for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 7. Financial & Audit Reports (Transparency Page + Admin Upload)
create table if not exists public.financial_reports (
  id uuid primary key default gen_random_uuid(),
  title_bn text not null,
  title_en text not null default '',
  report_type text not null default 'monthly' check (report_type in ('monthly', 'annual', 'audit', 'project')),
  period_label text not null default '',
  total_income numeric not null default 0,
  total_expense numeric not null default 0,
  summary_bn text not null default '',
  summary_en text not null default '',
  pdf_url text not null default '',
  published boolean not null default true,
  published_at date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.financial_reports enable row level security;

drop policy if exists "Public reads published reports" on public.financial_reports;
create policy "Public reads published reports"
on public.financial_reports for select
to anon, authenticated
using (published = true or public.is_active_admin());

drop policy if exists "Admins manage reports" on public.financial_reports;
create policy "Admins manage reports"
on public.financial_reports for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 8. Library Books
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  name_bn text not null,
  name_en text not null default '',
  author_bn text not null default '',
  author_en text not null default '',
  category_bn text not null default '',
  category_en text not null default '',
  language text not null default 'বাংলা',
  quantity integer not null default 1,
  status text not null default 'available' check (status in ('available', 'unavailable')),
  cover_url text not null default '',
  pdf_url text not null default '',
  description_bn text not null default '',
  description_en text not null default '',
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;

drop policy if exists "Public reads books" on public.books;
create policy "Public reads books"
on public.books for select
to anon, authenticated
using (true);

drop policy if exists "Admins manage books" on public.books;
create policy "Admins manage books"
on public.books for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 9. Shura Council Members
create table if not exists public.shura_members (
  id uuid primary key default gen_random_uuid(),
  name_bn text not null,
  name_en text not null default '',
  position_bn text not null default '',
  position_en text not null default '',
  role_bn text not null default 'শূরা সদস্য',
  role_en text not null default 'Shura Member',
  session_label text not null default '২০২৬',
  display_order integer not null default 1,
  active boolean not null default true,
  is_featured boolean not null default false,
  phone text not null default '',
  facebook_url text not null default '',
  photo_url text not null default '',
  bio_bn text not null default '',
  bio_en text not null default '',
  created_at timestamptz not null default now()
);

alter table public.shura_members add column if not exists is_featured boolean not null default false;
alter table public.shura_members add column if not exists phone text not null default '';
alter table public.shura_members add column if not exists facebook_url text not null default '';

alter table public.shura_members enable row level security;

drop policy if exists "Public reads active shura" on public.shura_members;
create policy "Public reads active shura"
on public.shura_members for select
to anon, authenticated
using (active = true or public.is_active_admin());

drop policy if exists "Admins manage shura" on public.shura_members;
create policy "Admins manage shura"
on public.shura_members for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 10. Reminders (Quran & Hadith)
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  type_bn text not null default 'কুরআন',
  type_en text not null default 'Quran',
  category_bn text not null default 'দান',
  category_en text not null default 'Charity',
  reference_bn text not null default '',
  reference_en text not null default '',
  text_bn text not null,
  text_en text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reminders enable row level security;

drop policy if exists "Public reads active reminders" on public.reminders;
create policy "Public reads active reminders"
on public.reminders for select
to anon, authenticated
using (active = true or public.is_active_admin());

drop policy if exists "Admins manage reminders" on public.reminders;
create policy "Admins manage reminders"
on public.reminders for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 11. Site Settings & Bilingual CMS Texts
create table if not exists public.site_settings (
  key text primary key,
  group_name text not null default 'general',
  value_bn text not null default '',
  value_en text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public reads site settings" on public.site_settings;
create policy "Public reads site settings"
on public.site_settings for select
to anon, authenticated
using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
on public.site_settings for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 12. Contact & Volunteer Inquiries (Public Insert; Admin Read/Manage)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'contact' check (type in ('contact', 'volunteer')),
  name text not null,
  mobile text not null default '',
  email text not null default '',
  subject text not null default '',
  message text not null,
  skills text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Public submits contact messages" on public.contact_messages;
create policy "Public submits contact messages"
on public.contact_messages for insert
to anon, authenticated
with check (status = 'new');

drop policy if exists "Admins manage contact messages" on public.contact_messages;
create policy "Admins manage contact messages"
on public.contact_messages for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 13. Audit Logs (Admin Accountability)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null default 'admin',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  summary text not null,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

drop policy if exists "Admins read and write audit logs" on public.audit_logs;
create policy "Admins read and write audit logs"
on public.audit_logs for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- 14. News & Field Updates (Project Launch & Completion Announcements)
create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null default 'announcement' check (category in ('launch', 'completion', 'announcement', 'story')),
  project_id uuid references public.projects(id) on delete set null,
  title_bn text not null,
  title_en text not null default '',
  summary_bn text not null default '',
  summary_en text not null default '',
  content_bn text not null default '',
  content_en text not null default '',
  cover_image text not null default '',
  facebook_post_url text not null default '',
  author_bn text not null default 'মিডিয়া ও দাওয়াহ বিভাগ',
  author_en text not null default 'Media & Dawah Wing',
  featured boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.news_posts enable row level security;

drop policy if exists "Public reads published news" on public.news_posts;
create policy "Public reads published news"
on public.news_posts for select
to anon, authenticated
using (status = 'published' or public.is_active_admin());

drop policy if exists "Admins manage news" on public.news_posts;
create policy "Admins manage news"
on public.news_posts for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- Safe aggregate count of private beneficiaries table (never leaks PII)
create or replace function public.get_beneficiary_family_count()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from public.beneficiaries;
$$;

grant execute on function public.get_beneficiary_family_count() to anon, authenticated;

-- 15. Members & Monthly Hadiya Tracking (Credits General Fund / সাধারণ ফান্ড)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text unique not null,
  name text not null,
  guardian_name text not null default '',
  mobile text not null,
  email text not null default '',
  address text not null default '',
  profession text not null default '',
  monthly_fee numeric not null check (monthly_fee > 0),
  joined_month text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Active', 'Paused', 'Inactive')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.members enable row level security;

drop policy if exists "Public can submit member application" on public.members;
create policy "Public can submit member application"
on public.members for insert
to anon, authenticated
with check (status = 'Pending' and monthly_fee > 0);

drop policy if exists "Admins manage members" on public.members;
create policy "Admins manage members"
on public.members for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

create table if not exists public.member_payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  receipt_no text unique not null,
  billing_month text not null,
  amount numeric not null check (amount > 0),
  fund text not null default 'সাধারণ ফান্ড',
  payment_method text not null default '',
  account_number text not null default '',
  transaction_id text not null default '',
  status text not null default 'Pending' check (status in ('Pending', 'Verified', 'Cancelled')),
  paid_at timestamptz not null default now(),
  note text not null default '',
  created_at timestamptz not null default now()
);

create unique index if not exists idx_member_payments_unique_month
  on public.member_payments (member_id, billing_month)
  where status <> 'Cancelled';

alter table public.member_payments enable row level security;

drop policy if exists "Admins manage member payments" on public.member_payments;
create policy "Admins manage member payments"
on public.member_payments for all
to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

-- Safe public receipt verification function (checks both donations & member hadiya; never leaks PII)
create or replace function public.verify_donation_receipt(p_receipt_no text)
returns table (
  receipt_no text,
  fund text,
  amount numeric,
  payment_method text,
  status text,
  created_at timestamptz,
  masked_donor_name text
)
language sql
stable
security definer
set search_path = public
as $$
  (
    select
      d.receipt_no,
      d.fund,
      d.amount,
      d.payment_method,
      d.status,
      d.created_at,
      case
        when char_length(d.donor_name) <= 2 then '***'
        else left(d.donor_name, 2) || '***'
      end as masked_donor_name
    from public.donations d
    where upper(d.receipt_no) = upper(trim(p_receipt_no))
  )
  union all
  (
    select
      mp.receipt_no,
      mp.fund || ' (' || mp.billing_month || ')' as fund,
      mp.amount,
      mp.payment_method,
      mp.status,
      mp.paid_at as created_at,
      case
        when char_length(m.name) <= 2 then '***'
        else left(m.name, 2) || '***'
      end as masked_donor_name
    from public.member_payments mp
    join public.members m on m.id = mp.member_id
    where upper(mp.receipt_no) = upper(trim(p_receipt_no))
  )
  limit 1;
$$;

grant execute on function public.verify_donation_receipt(text) to anon, authenticated;

-- Safe public lookup for a member's own monthly paid/due ledger (masks PII)
create or replace function public.lookup_member_dues(p_identifier text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_clean text := trim(coalesce(p_identifier, ''));
  v_member record;
  v_payments jsonb;
begin
  if v_clean = '' then
    return jsonb_build_object('found', false);
  end if;

  select id, member_code, name, monthly_fee, joined_month, status
  into v_member
  from public.members
  where upper(member_code) = upper(v_clean)
     or regexp_replace(mobile, '[^0-9]', '', 'g') = regexp_replace(v_clean, '[^0-9]', '', 'g')
  order by created_at desc
  limit 1;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'receipt_no', receipt_no,
        'billing_month', billing_month,
        'amount', amount,
        'fund', fund,
        'payment_method', payment_method,
        'status', status,
        'paid_at', paid_at
      )
      order by billing_month desc
    ),
    '[]'::jsonb
  )
  into v_payments
  from public.member_payments
  where member_id = v_member.id and status <> 'Cancelled';

  return jsonb_build_object(
    'found', true,
    'member', jsonb_build_object(
      'member_code', v_member.member_code,
      'masked_name', case when char_length(v_member.name) <= 2 then '***' else left(v_member.name, 2) || '***' end,
      'monthly_fee', v_member.monthly_fee,
      'joined_month', v_member.joined_month,
      'status', v_member.status
    ),
    'payments', v_payments
  );
end;
$$;

grant execute on function public.lookup_member_dues(text) to anon, authenticated;

-- Safe public submission for monthly member hadiya payment (always Pending -> General Fund)
create or replace function public.submit_member_hadiya(
  p_identifier text,
  p_billing_month text,
  p_amount numeric,
  p_payment_method text,
  p_account_number text,
  p_transaction_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := trim(coalesce(p_identifier, ''));
  v_member record;
  v_receipt text;
  v_inserted record;
begin
  if v_clean = '' or p_amount <= 0 or trim(coalesce(p_billing_month, '')) = '' then
    return jsonb_build_object('ok', false, 'error', 'Invalid member ID, month, or amount.');
  end if;

  select id, member_code, name, monthly_fee
  into v_member
  from public.members
  where upper(member_code) = upper(v_clean)
     or regexp_replace(mobile, '[^0-9]', '', 'g') = regexp_replace(v_clean, '[^0-9]', '', 'g')
  order by created_at desc
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Member not found. Please register first.');
  end if;

  if exists (
    select 1 from public.member_payments
    where member_id = v_member.id and billing_month = trim(p_billing_month) and status <> 'Cancelled'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Payment already recorded or pending for this month.');
  end if;

  v_receipt := 'KU-HDY-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0');

  insert into public.member_payments (
    member_id, receipt_no, billing_month, amount, fund, payment_method, account_number, transaction_id, status
  ) values (
    v_member.id, v_receipt, trim(p_billing_month), p_amount, 'সাধারণ ফান্ড',
    coalesce(p_payment_method, ''), coalesce(p_account_number, ''), coalesce(p_transaction_id, ''), 'Pending'
  )
  returning receipt_no, billing_month, amount, fund, payment_method, status, paid_at into v_inserted;

  return jsonb_build_object(
    'ok', true,
    'receipt', jsonb_build_object(
      'receipt_no', v_inserted.receipt_no,
      'member_code', v_member.member_code,
      'masked_name', case when char_length(v_member.name) <= 2 then '***' else left(v_member.name, 2) || '***' end,
      'billing_month', v_inserted.billing_month,
      'amount', v_inserted.amount,
      'fund', v_inserted.fund,
      'payment_method', v_inserted.payment_method,
      'status', v_inserted.status,
      'paid_at', v_inserted.paid_at
    )
  );
end;
$$;

grant execute on function public.submit_member_hadiya(text, text, numeric, text, text, text) to anon, authenticated;

-- 16. Supabase Storage RLS Policies for Public Assets & Admin Uploads
drop policy if exists "Public read charity assets" on storage.objects;
create policy "Public read charity assets"
on storage.objects for select
to anon, authenticated
using (bucket_id in ('project-images', 'qr-codes', 'book-covers', 'shura-photos', 'financial-reports'));

drop policy if exists "Admins upload charity assets" on storage.objects;
create policy "Admins upload charity assets"
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('project-images', 'qr-codes', 'book-covers', 'shura-photos', 'financial-reports')
  and public.is_active_admin()
);

drop policy if exists "Admins update charity assets" on storage.objects;
create policy "Admins update charity assets"
on storage.objects for update
to authenticated
using (
  bucket_id in ('project-images', 'qr-codes', 'book-covers', 'shura-photos', 'financial-reports')
  and public.is_active_admin()
);

drop policy if exists "Admins delete charity assets" on storage.objects;
create policy "Admins delete charity assets"
on storage.objects for delete
to authenticated
using (
  bucket_id in ('project-images', 'qr-codes', 'book-covers', 'shura-photos', 'financial-reports')
  and public.is_active_admin()
);

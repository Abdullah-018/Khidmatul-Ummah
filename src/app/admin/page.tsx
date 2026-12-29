import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  AdminUserProfile,
  AuditLog,
  BeneficiaryRecord,
  BookItem,
  ContactMessage,
  DonationAccount,
  DonationRecord,
  DonorRecord,
  FinancialReport,
  MemberPaymentRecord,
  MemberRecord,
  NewsPost,
  ProjectItem,
  ReminderItem,
  ShuraMember,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminProfile } = await supabase
    .from("admin_users")
    .select("id, email, full_name, role, active")
    .eq("id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (!adminProfile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-lg rounded-3xl border border-amber-200 bg-white p-8 shadow-md">
          <h1 className="text-xl font-bold text-emerald-950">এডমিন অনুমোদন প্রয়োজন</h1>
          <p className="mt-2 text-sm text-slate-600">
            আপনি <strong>{user.email}</strong> হিসেবে সাইন-ইন করেছেন, তবে এই একাউন্টটি এখনো{" "}
            <code>public.admin_users</code> টেবিলে সক্রিয় এডমিন হিসেবে যুক্ত করা হয়নি।
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-emerald-300">
{`insert into public.admin_users (id, email, full_name, role, active)
values ('${user.id}', '${user.email}', 'Central Admin', 'super_admin', true);`}
          </pre>
          <div className="mt-6 flex gap-3">
            <Link
              href="/"
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
            >
              হোমপেজ
            </Link>
            <Link
              href="/admin/login"
              className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
            >
              আবার চেষ্টা করুন
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const [
    projectsRes,
    newsRes,
    donationsRes,
    donorsRes,
    beneficiariesRes,
    membersRes,
    memberPaymentsRes,
    accountsRes,
    reportsRes,
    booksRes,
    shuraRes,
    remindersRes,
    settingsRes,
    messagesRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("projects").select("*").order("date", { ascending: false }),
    supabase.from("news_posts").select("*").order("published_at", { ascending: false }),
    supabase.from("donations").select("*").order("created_at", { ascending: false }),
    supabase.from("donors").select("*").order("total_amount", { ascending: false }),
    supabase.from("beneficiaries").select("*").order("priority_score", { ascending: false }),
    supabase.from("members").select("*").order("created_at", { ascending: false }),
    supabase.from("member_payments").select("*").order("billing_month", { ascending: false }),
    supabase.from("donation_accounts").select("*").order("display_order", { ascending: true }),
    supabase.from("financial_reports").select("*").order("published_at", { ascending: false }),
    supabase.from("books").select("*").order("created_at", { ascending: false }),
    supabase.from("shura_members").select("*").order("display_order", { ascending: true }),
    supabase.from("reminders").select("*").order("created_at", { ascending: false }),
    supabase.from("site_settings").select("*"),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
    supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  return (
    <AdminDashboardClient
      admin={adminProfile as AdminUserProfile}
      initialProjects={(projectsRes.data || []) as ProjectItem[]}
      initialNews={(newsRes.data || []) as NewsPost[]}
      initialDonations={(donationsRes.data || []) as DonationRecord[]}
      initialDonors={(donorsRes.data || []) as DonorRecord[]}
      initialBeneficiaries={(beneficiariesRes.data || []) as BeneficiaryRecord[]}
      initialMembers={(membersRes.data || []) as MemberRecord[]}
      initialMemberPayments={(memberPaymentsRes.data || []) as MemberPaymentRecord[]}
      initialAccounts={(accountsRes.data || []) as DonationAccount[]}
      initialReports={(reportsRes.data || []) as FinancialReport[]}
      initialBooks={(booksRes.data || []) as BookItem[]}
      initialShura={(shuraRes.data || []) as ShuraMember[]}
      initialReminders={(remindersRes.data || []) as ReminderItem[]}
      initialSettings={(settingsRes.data || []) as { key: string; group_name: string; value_bn: string; value_en: string }[]}
      initialMessages={(messagesRes.data || []) as ContactMessage[]}
      initialLogs={(logsRes.data || []) as AuditLog[]}
    />
  );
}

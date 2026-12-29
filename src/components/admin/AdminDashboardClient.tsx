"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Pencil,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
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
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  adminCreate,
  adminDelete,
  adminUpdate,
  downloadCSV,
  uploadAssetToBucket,
} from "@/lib/admin-api";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";
import {
  AuditBackupTab,
  InboxTab,
  RemindersTab,
  SettingsTab,
} from "@/components/admin/AdminCmsTabs";
import { AdminMembersTab } from "@/components/admin/AdminMembersTab";

type TabId =
  | "dashboard"
  | "projects"
  | "news"
  | "donations"
  | "donors"
  | "members"
  | "beneficiaries"
  | "accounts"
  | "reports"
  | "library"
  | "shura"
  | "reminders"
  | "settings"
  | "inbox"
  | "audit";

interface AdminProps {
  admin: AdminUserProfile;
  initialProjects: ProjectItem[];
  initialNews: NewsPost[];
  initialDonations: DonationRecord[];
  initialDonors: DonorRecord[];
  initialBeneficiaries: BeneficiaryRecord[];
  initialMembers: MemberRecord[];
  initialMemberPayments: MemberPaymentRecord[];
  initialAccounts: DonationAccount[];
  initialReports: FinancialReport[];
  initialBooks: BookItem[];
  initialShura: ShuraMember[];
  initialReminders: ReminderItem[];
  initialSettings: { key: string; group_name: string; value_bn: string; value_en: string }[];
  initialMessages: ContactMessage[];
  initialLogs: AuditLog[];
}

export function AdminDashboardClient({
  admin,
  initialProjects,
  initialNews,
  initialDonations,
  initialDonors,
  initialBeneficiaries,
  initialMembers,
  initialMemberPayments,
  initialAccounts,
  initialReports,
  initialBooks,
  initialShura,
  initialReminders,
  initialSettings,
  initialMessages,
  initialLogs,
}: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [projects, setProjects] = useState(initialProjects);
  const [newsPosts, setNewsPosts] = useState(initialNews);
  const [donations, setDonations] = useState(initialDonations);
  const [donors, setDonors] = useState(initialDonors);
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [members, setMembers] = useState(initialMembers);
  const [memberPayments, setMemberPayments] = useState(initialMemberPayments);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [reports, setReports] = useState(initialReports);
  const [books, setBooks] = useState(initialBooks);
  const [shura, setShura] = useState(initialShura);
  const [reminders, setReminders] = useState(initialReminders);
  const [messages, setMessages] = useState(initialMessages);
  const [logs] = useState(initialLogs);

  const [search, setSearch] = useState("");
  const [donationFilter, setDonationFilter] = useState("ALL");

  // Edit IDs per module
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [editNewsId, setEditNewsId] = useState<string | null>(null);
  const [editDonationId, setEditDonationId] = useState<string | null>(null);
  const [editDonorId, setEditDonorId] = useState<string | null>(null);
  const [editBenId, setEditBenId] = useState<string | null>(null);
  const [editAccId, setEditAccId] = useState<string | null>(null);
  const [editReportId, setEditReportId] = useState<string | null>(null);
  const [editBookId, setEditBookId] = useState<string | null>(null);
  const [editShuraId, setEditShuraId] = useState<string | null>(null);

  // Forms State
  const emptyProjForm = {
    type: "upcoming" as "upcoming" | "completed",
    status: "published" as "published" | "draft",
    title_bn: "",
    title_en: "",
    short_bn: "",
    short_en: "",
    details_bn: "",
    details_en: "",
    date: new Date().toISOString().slice(0, 10),
    location_bn: "চালা গ্রাম",
    location_en: "Chala Village",
    expense: 0,
    target: 0,
    raised: 0,
    beneficiaries_count: 0,
    jimmadar_bn: "",
    jimmadar_en: "",
    featured_image: "",
    video_url: "",
  };
  const [projForm, setProjForm] = useState(emptyProjForm);

  const emptyNewsForm = {
    category: "launch" as "launch" | "completion" | "announcement" | "story",
    project_id: "",
    title_bn: "",
    title_en: "",
    summary_bn: "",
    summary_en: "",
    content_bn: "",
    content_en: "",
    facebook_post_url: "",
    cover_image: "",
    author_bn: "মিডিয়া ও দাওয়াহ বিভাগ",
    author_en: "Media & Dawah Wing",
    featured: false,
    status: "published" as "published" | "draft",
  };
  const [newsForm, setNewsForm] = useState(emptyNewsForm);

  const emptyDonationForm = {
    donor_name: "",
    mobile: "",
    email: "",
    address: "",
    fund: "সাধারণ ফান্ড",
    frequency: "one_time" as "one_time" | "monthly",
    amount: 0,
    payment_method: "নগদ / ক্যাশ",
    transaction_id: "",
    status: "Verified" as "Pending" | "Verified" | "Approved" | "Cancelled",
    admin_note: "",
  };
  const [donationForm, setDonationForm] = useState(emptyDonationForm);

  const emptyDonorForm = {
    name: "",
    mobile: "",
    email: "",
    address: "",
    status: "Active" as "Active" | "Inactive",
    note: "",
    total_amount: 0,
    total_donations: 0,
  };
  const [donorForm, setDonorForm] = useState(emptyDonorForm);

  const emptyBenForm = {
    name: "",
    guardian_name: "",
    mobile: "",
    area: "",
    address: "",
    category: "সাধারণ অসহায়",
    verification_status: "নতুন",
    family_members: 4,
    earning_members: 1,
    monthly_income: 4000,
    previous_aid_count: 0,
    has_debt: false,
    has_illness: false,
    has_disability: false,
    needsText: "খাদ্য",
    notes: "",
  };
  const [benForm, setBenForm] = useState(emptyBenForm);

  const emptyAccForm = {
    type: "bkash" as "bkash" | "nagad" | "bank" | "card",
    label_bn: "",
    label_en: "",
    account_number: "",
    holder_bn: "",
    holder_en: "",
    instruction_bn: "",
    gateway_url: "",
    qr_image: "",
    active: true,
  };
  const [accForm, setAccForm] = useState(emptyAccForm);

  const emptyReportForm = {
    title_bn: "",
    title_en: "",
    report_type: "monthly" as "monthly" | "annual" | "audit" | "project",
    period_label: "",
    total_income: 0,
    total_expense: 0,
    summary_bn: "",
    summary_en: "",
    pdf_url: "",
    published: true,
  };
  const [reportForm, setReportForm] = useState(emptyReportForm);

  const emptyBookForm = {
    name_bn: "",
    name_en: "",
    author_bn: "",
    category_bn: "হাদিস",
    language: "বাংলা",
    quantity: 1,
    status: "available" as "available" | "unavailable",
    description_bn: "",
  };
  const [bookForm, setBookForm] = useState(emptyBookForm);

  const emptyShuraForm = {
    name_bn: "",
    name_en: "",
    position_bn: "",
    position_en: "",
    role_bn: "শূরা সদস্য",
    session_label: "২০২৬",
    display_order: 1,
    active: true,
    is_featured: false,
    phone: "",
    facebook_url: "",
    photo_url: "",
    bio_bn: "",
    bio_en: "",
  };
  const [shuraForm, setShuraForm] = useState(emptyShuraForm);

  const notify = (text: string, type: "ok" | "err" = "ok") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "ড্যাশবোর্ড", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "projects", label: "প্রকল্পসমূহ", icon: <FolderKanban className="h-4 w-4" /> },
    { id: "news", label: "সংবাদ ও প্রচার", icon: <Newspaper className="h-4 w-4" /> },
    { id: "donations", label: "দান ও রসিদ", icon: <HandCoins className="h-4 w-4" /> },
    { id: "donors", label: "ডোনার তালিকা", icon: <Users className="h-4 w-4" /> },
    { id: "members", label: "সদস্য ও মাসিক হাদিয়া", icon: <UserCheck className="h-4 w-4" /> },
    { id: "beneficiaries", label: "উপকারভোগী", icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "accounts", label: "দানের একাউন্ট", icon: <Wallet className="h-4 w-4" /> },
    { id: "reports", label: "আর্থিক প্রতিবেদন", icon: <FileText className="h-4 w-4" /> },
    { id: "library", label: "লাইব্রেরি", icon: <BookOpen className="h-4 w-4" /> },
    { id: "shura", label: "শূরা সদস্য", icon: <Users className="h-4 w-4" /> },
    { id: "reminders", label: "দ্বীনি স্মরণিকা", icon: <Sparkles className="h-4 w-4" /> },
    { id: "settings", label: "টেক্সট ও সেটিংস", icon: <Settings className="h-4 w-4" /> },
    { id: "inbox", label: "বার্তা ও স্বেচ্ছাসেবক", icon: <Mail className="h-4 w-4" /> },
    { id: "audit", label: "অডিট লগ ও ব্যাকআপ", icon: <ClipboardList className="h-4 w-4" /> },
  ];

  const kpis = useMemo(() => {
    const completed = projects.filter((p) => p.type === "completed");
    const totalExpense = completed.reduce((s, p) => s + Number(p.expense || 0), 0);
    const verifiedHadiya = memberPayments
      .filter((p) => p.status === "Verified")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalDonations =
      donations
        .filter((d) => d.status !== "Cancelled")
        .reduce((s, d) => s + Number(d.amount || 0), 0) + verifiedHadiya;
    const pendingCount = donations.filter((d) => d.status === "Pending").length;
    return [
      { label: "সম্পন্ন প্রকল্প", value: formatNumber(completed.length, "bn") },
      { label: "চলমান / পরবর্তী", value: formatNumber(projects.length - completed.length, "bn") },
      { label: "মোট প্রকল্প ব্যয়", value: formatBDT(totalExpense, "bn") },
      { label: "মোট সংগ্রহ (হাদিয়াসহ)", value: formatBDT(totalDonations, "bn") },
      { label: "অপেক্ষমাণ দান (Pending)", value: formatNumber(pendingCount, "bn") },
      { label: "নিয়মিত সদস্য", value: formatNumber(members.length, "bn") },
      { label: "উপকারভোগী পরিবার", value: formatNumber(beneficiaries.length, "bn") },
      { label: "প্রকাশিত সংবাদ", value: formatNumber(newsPosts.length, "bn") },
    ];
  }, [projects, donations, memberPayments, members, beneficiaries, newsPosts]);

  const filteredDonations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return donations.filter((d) => {
      if (donationFilter !== "ALL" && d.status !== donationFilter) return false;
      if (!q) return true;
      return `${d.receipt_no} ${d.donor_name} ${d.mobile} ${d.fund} ${d.transaction_id}`
        .toLowerCase()
        .includes(q);
    });
  }, [donations, donationFilter, search]);

  return (
    <div className="flex min-h-screen bg-emerald-50/40">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-emerald-950/10 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <img src="/images/logo.png" alt="Logo" className="h-10 w-10 rounded-full border" />
            <div>
              <p className="text-sm font-bold text-emerald-950">খিদমাতুল উম্মাহ</p>
              <p className="text-[11px] font-semibold text-emerald-700">
                {admin.role === "super_admin" ? "Super Admin" : admin.role}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
                setSearch("");
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                tab === item.id
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-950"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4 text-xs text-slate-500">
          <p className="truncate font-semibold text-slate-700">{admin.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2 font-bold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-emerald-950/10 bg-white/95 px-4 py-3.5 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-emerald-200 p-2 text-emerald-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-emerald-950 sm:text-lg">
                খিদমাতুল উম্মাহ কন্ট্রোল প্যানেল
              </h1>
              <p className="text-xs text-emerald-700">
                Full Add • Edit • Delete Control • Audit Logging Active
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
          >
            <span>ওয়েবসাইট দেখুন</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        {toast && (
          <div
            className={`mx-6 mt-4 rounded-xl px-4 py-3 text-xs font-bold shadow-xs ${
              toast.type === "ok"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {/* 1. DASHBOARD */}
          {tab === "dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-xs"
                  >
                    <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                    <p className="mt-2 text-2xl font-extrabold text-emerald-950">{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-xs">
                  <h2 className="text-base font-bold text-emerald-950">
                    সাম্প্রতিক অপেক্ষমাণ দান (Pending)
                  </h2>
                  <div className="mt-4 space-y-3">
                    {donations.filter((d) => d.status === "Pending").slice(0, 5).length ? (
                      donations
                        .filter((d) => d.status === "Pending")
                        .slice(0, 5)
                        .map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                          >
                            <div>
                              <p className="font-bold text-emerald-950">
                                {d.donor_name} • {formatBDT(d.amount, "bn")}
                              </p>
                              <p className="text-slate-500">
                                {d.receipt_no} • {d.fund}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const updated = await adminUpdate<DonationRecord>("donations", d.id, {
                                    status: "Verified",
                                  });
                                  setDonations((prev) =>
                                    prev.map((x) => (x.id === d.id ? updated : x))
                                  );
                                  notify("দান ভেরিফাই করা হয়েছে ও ডোনার তালিকা আপডেট হয়েছে।");
                                } catch (err) {
                                  notify(String(err), "err");
                                }
                              }}
                              className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                            >
                              ভেরিফাই
                            </button>
                          </div>
                        ))
                    ) : (
                      <p className="text-xs text-slate-500">কোনো পেন্ডিং দান নেই।</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-xs">
                  <h2 className="text-base font-bold text-emerald-950">নতুন বার্তা ও আবেদন</h2>
                  <div className="mt-4 space-y-3">
                    {messages.slice(0, 4).length ? (
                      messages.slice(0, 4).map((m) => (
                        <div key={m.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                          <p className="font-bold text-emerald-950">
                            {m.name} ({m.type === "volunteer" ? "স্বেচ্ছাসেবক" : "যোগাযোগ"})
                          </p>
                          <p className="mt-1 line-clamp-2 text-slate-600">{m.message}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">নতুন কোনো বার্তা নেই।</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. PROJECTS (Add + Edit + Delete) */}
          {tab === "projects" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editProjectId) {
                      const updated = await adminUpdate<ProjectItem>("projects", editProjectId, projForm);
                      setProjects((prev) => prev.map((p) => (p.id === editProjectId ? updated : p)));
                      notify("প্রকল্প সফলভাবে আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<ProjectItem>("projects", projForm);
                      setProjects((prev) => [created, ...prev]);
                      notify("নতুন প্রকল্প সংরক্ষণ ও প্রকাশ করা হয়েছে।");
                    }
                    setEditProjectId(null);
                    setProjForm(emptyProjForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editProjectId ? "প্রকল্প এডিট করুন" : "নতুন প্রকল্প যোগ করুন"}
                  </h2>
                  {editProjectId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditProjectId(null);
                        setProjForm(emptyProjForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <select
                    value={projForm.type}
                    onChange={(e) =>
                      setProjForm({ ...projForm, type: e.target.value as "upcoming" | "completed" })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="upcoming">চলমান / পরবর্তী প্রকল্প</option>
                    <option value="completed">সম্পন্ন প্রকল্প</option>
                  </select>
                  <select
                    value={projForm.status}
                    onChange={(e) =>
                      setProjForm({ ...projForm, status: e.target.value as "published" | "draft" })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="published">প্রকাশিত (Published)</option>
                    <option value="draft">ড্রাফট (Draft)</option>
                  </select>
                  <input
                    type="date"
                    value={projForm.date}
                    onChange={(e) => setProjForm({ ...projForm, date: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="প্রকল্পের শিরোনাম (বাংলা) *"
                    value={projForm.title_bn}
                    onChange={(e) => setProjForm({ ...projForm, title_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Project Title (English)"
                    value={projForm.title_en}
                    onChange={(e) => setProjForm({ ...projForm, title_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="জিম্মাদার (দায়িত্বশীল)"
                    value={projForm.jimmadar_bn}
                    onChange={(e) => setProjForm({ ...projForm, jimmadar_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="লোকেশন (বাংলা)"
                    value={projForm.location_bn}
                    onChange={(e) => setProjForm({ ...projForm, location_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="মোট ব্যয় (৳)"
                    value={projForm.expense}
                    onChange={(e) => setProjForm({ ...projForm, expense: Number(e.target.value) })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="লক্ষ্য অ্যামাউন্ট (৳)"
                    value={projForm.target}
                    onChange={(e) => setProjForm({ ...projForm, target: Number(e.target.value) })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="সংগৃহীত তহবিল (৳)"
                    value={projForm.raised}
                    onChange={(e) => setProjForm({ ...projForm, raised: Number(e.target.value) })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="উপকারভোগী পরিবার/সংখ্যা"
                    value={projForm.beneficiaries_count}
                    onChange={(e) =>
                      setProjForm({ ...projForm, beneficiaries_count: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await uploadAssetToBucket("project-images", file);
                        setProjForm((p) => ({ ...p, featured_image: url }));
                        notify("ছবি আপলোড সম্পন্ন হয়েছে।");
                      } catch (err) {
                        notify(String(err), "err");
                      }
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    placeholder="সংক্ষিপ্ত বিবরণ (বাংলা)"
                    value={projForm.short_bn}
                    onChange={(e) => setProjForm({ ...projForm, short_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="বিস্তারিত বিবরণ (বাংলা)"
                    value={projForm.details_bn}
                    onChange={(e) => setProjForm({ ...projForm, details_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  {editProjectId ? "প্রকল্প আপডেট করুন" : "প্রকল্প সেভ ও পাবলিশ করুন"}
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="bg-emerald-50 font-bold text-emerald-950">
                    <tr>
                      <th className="px-4 py-3">শিরোনাম</th>
                      <th className="px-4 py-3">ধরন</th>
                      <th className="px-4 py-3">স্ট্যাটাস</th>
                      <th className="px-4 py-3">উপকারভোগী</th>
                      <th className="px-4 py-3">ব্যয় / লক্ষ্য</th>
                      <th className="px-4 py-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {projects.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-semibold">{p.title_bn}</td>
                        <td className="px-4 py-3">{p.type === "completed" ? "সম্পন্ন" : "পরবর্তী"}</td>
                        <td className="px-4 py-3">{p.status}</td>
                        <td className="px-4 py-3">{p.beneficiaries_count || 0}</td>
                        <td className="px-4 py-3 font-bold">
                          {formatBDT(p.type === "completed" ? p.expense : p.target, "bn")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditProjectId(p.id);
                                setProjForm({
                                  type: p.type,
                                  status: p.status,
                                  title_bn: p.title_bn,
                                  title_en: p.title_en,
                                  short_bn: p.short_bn,
                                  short_en: p.short_en,
                                  details_bn: p.details_bn,
                                  details_en: p.details_en,
                                  date: p.date || "",
                                  location_bn: p.location_bn,
                                  location_en: p.location_en,
                                  expense: p.expense,
                                  target: p.target,
                                  raised: p.raised,
                                  beneficiaries_count: p.beneficiaries_count || 0,
                                  jimmadar_bn: p.jimmadar_bn,
                                  jimmadar_en: p.jimmadar_en,
                                  featured_image: p.featured_image,
                                  video_url: p.video_url,
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await adminDelete("projects", p.id);
                                  setProjects((prev) => prev.filter((x) => x.id !== p.id));
                                  notify("প্রকল্প ডিলিট হয়েছে।");
                                } catch (err) {
                                  notify(String(err), "err");
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>ডিলিট</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2B. NEWS & MEDIA (Add + Edit + Delete) */}
          {tab === "news" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const payload = {
                      ...newsForm,
                      project_id: newsForm.project_id || null,
                    };
                    if (editNewsId) {
                      const updated = await adminUpdate<NewsPost>("news_posts", editNewsId, payload);
                      setNewsPosts((prev) => prev.map((x) => (x.id === editNewsId ? updated : x)));
                      notify("সংবাদ আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<NewsPost>("news_posts", payload);
                      setNewsPosts((prev) => [created, ...prev]);
                      notify("সংবাদটি ওয়েবসাইটে (/news) সফলভাবে প্রকাশিত হয়েছে।");
                    }
                    setEditNewsId(null);
                    setNewsForm(emptyNewsForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editNewsId ? "সংবাদ এডিট করুন" : "নতুন সংবাদ / প্রকল্প প্রচার পোস্ট প্রকাশ করুন (/news)"}
                  </h2>
                  {editNewsId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditNewsId(null);
                        setNewsForm(emptyNewsForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <select
                    value={newsForm.category}
                    onChange={(e) =>
                      setNewsForm({
                        ...newsForm,
                        category: e.target.value as "launch" | "completion" | "announcement" | "story",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="launch">নতুন প্রকল্প ঘোষণা (Launch)</option>
                    <option value="completion">প্রকল্প সমাপ্তি প্রতিবেদন (Completion)</option>
                    <option value="story">মাঠ পর্যায়ের আপডেট (Field Story)</option>
                    <option value="announcement">জরুরি ঘোষণা (Announcement)</option>
                  </select>

                  <select
                    value={newsForm.project_id}
                    onChange={(e) => setNewsForm({ ...newsForm, project_id: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">সংশ্লিষ্ট প্রকল্প নির্বাচন (ঐচ্ছিক)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title_bn}
                      </option>
                    ))}
                  </select>

                  <select
                    value={newsForm.status}
                    onChange={(e) =>
                      setNewsForm({
                        ...newsForm,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="published">প্রকাশিত (Published)</option>
                    <option value="draft">ড্রাফট (Draft)</option>
                  </select>

                  <input
                    required
                    placeholder="সংবাদের শিরোনাম (বাংলা) *"
                    value={newsForm.title_bn}
                    onChange={(e) => setNewsForm({ ...newsForm, title_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="News Headline (English)"
                    value={newsForm.title_en}
                    onChange={(e) => setNewsForm({ ...newsForm, title_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="ফেসবুক পোস্ট URL (ঐচ্ছিক)"
                    value={newsForm.facebook_post_url}
                    onChange={(e) =>
                      setNewsForm({ ...newsForm, facebook_post_url: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="সংক্ষিপ্ত সারাংশ (বাংলা) *"
                    value={newsForm.summary_bn}
                    onChange={(e) => setNewsForm({ ...newsForm, summary_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Short Summary (English)"
                    value={newsForm.summary_en}
                    onChange={(e) => setNewsForm({ ...newsForm, summary_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    rows={4}
                    required
                    placeholder="বিস্তারিত সংবাদ / ফেসবুক কনটেন্ট (বাংলা) *"
                    value={newsForm.content_bn}
                    onChange={(e) => setNewsForm({ ...newsForm, content_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={4}
                    placeholder="Full Article Body (English)"
                    value={newsForm.content_en}
                    onChange={(e) => setNewsForm({ ...newsForm, content_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await uploadAssetToBucket("project-images", file);
                        setNewsForm((p) => ({ ...p, cover_image: url }));
                        notify("সংবাদের কভার ছবি আপলোড সম্পন্ন।");
                      } catch (err) {
                        notify(String(err), "err");
                      }
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newsForm.featured}
                      onChange={(e) => setNewsForm({ ...newsForm, featured: e.target.checked })}
                    />
                    <span>প্রধান সংবাদ (Featured) হিসেবে দেখান</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  {editNewsId ? "সংবাদ আপডেট করুন" : "সংবাদ প্রকাশ করুন"}
                </button>
              </form>

              <div className="space-y-3">
                {newsPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {post.category} • {post.status}
                      </span>
                      <p className="mt-1 text-sm font-bold text-emerald-950">{post.title_bn}</p>
                      <p className="text-xs text-slate-500">
                        /news/{post.slug} • {formatDate(post.published_at, "bn")}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditNewsId(post.id);
                          setNewsForm({
                            category: post.category,
                            project_id: post.project_id || "",
                            title_bn: post.title_bn,
                            title_en: post.title_en,
                            summary_bn: post.summary_bn,
                            summary_en: post.summary_en,
                            content_bn: post.content_bn,
                            content_en: post.content_en,
                            facebook_post_url: post.facebook_post_url,
                            cover_image: post.cover_image,
                            author_bn: post.author_bn,
                            author_en: post.author_en,
                            featured: post.featured,
                            status: post.status,
                          });
                        }}
                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const url = `${window.location.origin}/news/${post.slug}`;
                          await navigator.clipboard.writeText(url);
                          notify("ফেসবুকে শেয়ার করার জন্য সংবাদ লিংক কপি হয়েছে!");
                        }}
                        className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700"
                      >
                        লিংক কপি (FB)
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("news_posts", post.id);
                          setNewsPosts((p) => p.filter((x) => x.id !== post.id));
                          notify("সংবাদ ডিলিট হয়েছে।");
                        }}
                        className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. DONATIONS (Manual Add + Edit Status/Note + Verify + Delete) */}
          {tab === "donations" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editDonationId) {
                      const updated = await adminUpdate<DonationRecord>(
                        "donations",
                        editDonationId,
                        donationForm
                      );
                      setDonations((p) => p.map((x) => (x.id === editDonationId ? updated : x)));
                      notify("দান তথ্য আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<DonationRecord>("donations", donationForm);
                      setDonations((p) => [created, ...p]);
                      notify("ম্যানুয়াল দান রসিদ যুক্ত হয়েছে।");
                    }
                    setEditDonationId(null);
                    setDonationForm(emptyDonationForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-emerald-950">
                    {editDonationId ? "দান ও স্ট্যাটাস এডিট করুন" : "হাতে / নগদ দান যোগ করুন"}
                  </h2>
                  {editDonationId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditDonationId(null);
                        setDonationForm(emptyDonationForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    placeholder="দাতার নাম *"
                    value={donationForm.donor_name}
                    onChange={(e) => setDonationForm({ ...donationForm, donor_name: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="মোবাইল নম্বর *"
                    value={donationForm.mobile}
                    onChange={(e) => setDonationForm({ ...donationForm, mobile: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="number"
                    min={1}
                    placeholder="পরিমাণ (৳) *"
                    value={donationForm.amount || ""}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, amount: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={donationForm.fund}
                    onChange={(e) => setDonationForm({ ...donationForm, fund: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="যাকাত ফান্ড">১. যাকাত ফান্ড</option>
                    <option value="সাধারণ ফান্ড">২. সাধারণ ফান্ড</option>
                  </select>
                  <input
                    placeholder="পদ্ধতি (নগদ / বিকাশ / ব্যাংক)"
                    value={donationForm.payment_method}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, payment_method: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="TxID / রেফারেন্স"
                    value={donationForm.transaction_id}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, transaction_id: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={donationForm.status}
                    onChange={(e) =>
                      setDonationForm({
                        ...donationForm,
                        status: e.target.value as "Pending" | "Verified" | "Approved" | "Cancelled",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="Approved">Approved</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <input
                    placeholder="এডমিন নোট"
                    value={donationForm.admin_note}
                    onChange={(e) => setDonationForm({ ...donationForm, admin_note: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2 text-xs font-bold text-white"
                >
                  {editDonationId ? "দান আপডেট করুন" : "দান সেভ করুন"}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="রসিদ, নাম, মোবাইল বা TxID খুঁজুন..."
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs"
                  />
                  <select
                    value={donationFilter}
                    onChange={(e) => setDonationFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="ALL">সব স্ট্যাটাস</option>
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="Approved">Approved</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCSV(
                      "donations.csv",
                      filteredDonations as unknown as Record<string, unknown>[]
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV এক্সপোর্ট</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="bg-emerald-50 font-bold text-emerald-950">
                    <tr>
                      <th className="px-4 py-3">রসিদ</th>
                      <th className="px-4 py-3">দাতা ও মোবাইল</th>
                      <th className="px-4 py-3">ফান্ড</th>
                      <th className="px-4 py-3">পরিমাণ</th>
                      <th className="px-4 py-3">TxID / মাধ্যম</th>
                      <th className="px-4 py-3">স্ট্যাটাস</th>
                      <th className="px-4 py-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDonations.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-3 font-bold">{d.receipt_no}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{d.donor_name}</p>
                          <p className="text-slate-500">{d.mobile}</p>
                        </td>
                        <td className="px-4 py-3">{d.fund}</td>
                        <td className="px-4 py-3 font-bold text-emerald-800">
                          {formatBDT(d.amount, "bn")}
                        </td>
                        <td className="px-4 py-3">
                          <p>{d.payment_method}</p>
                          <p className="font-mono text-[11px] text-slate-500">{d.transaction_id || "-"}</p>
                        </td>
                        <td className="px-4 py-3 font-bold">{d.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {d.status === "Pending" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const updated = await adminUpdate<DonationRecord>("donations", d.id, {
                                    status: "Verified",
                                  });
                                  setDonations((p) => p.map((x) => (x.id === d.id ? updated : x)));
                                  notify("দান ভেরিফাই সম্পন্ন।");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 font-bold text-white"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Verify</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditDonationId(d.id);
                                setDonationForm({
                                  donor_name: d.donor_name,
                                  mobile: d.mobile,
                                  email: d.email,
                                  address: d.address,
                                  fund: d.fund,
                                  frequency: d.frequency,
                                  amount: d.amount,
                                  payment_method: d.payment_method,
                                  transaction_id: d.transaction_id,
                                  status: d.status,
                                  admin_note: d.admin_note,
                                });
                              }}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800"
                            >
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminDelete("donations", d.id);
                                setDonations((p) => p.filter((x) => x.id !== d.id));
                                notify("রসিদ ডিলিট হয়েছে।");
                              }}
                              className="rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700"
                            >
                              ডিলিট
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. DONORS (Add + Edit + Delete + Export) */}
          {tab === "donors" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editDonorId) {
                      const updated = await adminUpdate<DonorRecord>("donors", editDonorId, donorForm);
                      setDonors((p) => p.map((x) => (x.id === editDonorId ? updated : x)));
                      notify("ডোনার তথ্য আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<DonorRecord>("donors", {
                        ...donorForm,
                        source: "admin",
                      });
                      setDonors((p) => [created, ...p]);
                      notify("নতুন ডোনার যুক্ত হয়েছে।");
                    }
                    setEditDonorId(null);
                    setDonorForm(emptyDonorForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editDonorId ? "ডোনার তথ্য এডিট করুন" : "নতুন ডোনার যোগ করুন"}
                  </h2>
                  {editDonorId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditDonorId(null);
                        setDonorForm(emptyDonorForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    placeholder="ডোনারের নাম *"
                    value={donorForm.name}
                    onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="মোবাইল নম্বর"
                    value={donorForm.mobile}
                    onChange={(e) => setDonorForm({ ...donorForm, mobile: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="ইমেইল"
                    value={donorForm.email}
                    onChange={(e) => setDonorForm({ ...donorForm, email: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={donorForm.status}
                    onChange={(e) =>
                      setDonorForm({ ...donorForm, status: e.target.value as "Active" | "Inactive" })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="Active">সক্রিয় (Active)</option>
                    <option value="Inactive">নিষ্ক্রিয় (Inactive)</option>
                  </select>
                  <input
                    placeholder="ঠিকানা"
                    value={donorForm.address}
                    onChange={(e) => setDonorForm({ ...donorForm, address: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="মোট দান (৳)"
                    value={donorForm.total_amount}
                    onChange={(e) =>
                      setDonorForm({ ...donorForm, total_amount: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="নোট"
                    value={donorForm.note}
                    onChange={(e) => setDonorForm({ ...donorForm, note: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                  />
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                  >
                    {editDonorId ? "ডোনার আপডেট করুন" : "ডোনার সেভ করুন"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCSV("donors.csv", donors as unknown as Record<string, unknown>[])
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>CSV এক্সপোর্ট</span>
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="bg-emerald-50 font-bold text-emerald-950">
                    <tr>
                      <th className="px-4 py-3">নাম</th>
                      <th className="px-4 py-3">মোবাইল</th>
                      <th className="px-4 py-3">মোট দান</th>
                      <th className="px-4 py-3">সংখ্যা</th>
                      <th className="px-4 py-3">স্ট্যাটাস</th>
                      <th className="px-4 py-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {donors.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-3 font-semibold">{d.name}</td>
                        <td className="px-4 py-3">{d.mobile}</td>
                        <td className="px-4 py-3 font-bold text-emerald-800">
                          {formatBDT(d.total_amount, "bn")}
                        </td>
                        <td className="px-4 py-3">{formatNumber(d.total_donations, "bn")}</td>
                        <td className="px-4 py-3">{d.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditDonorId(d.id);
                                setDonorForm({
                                  name: d.name,
                                  mobile: d.mobile,
                                  email: d.email,
                                  address: d.address,
                                  status: d.status,
                                  note: d.note,
                                  total_amount: d.total_amount,
                                  total_donations: d.total_donations,
                                });
                              }}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800"
                            >
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminDelete("donors", d.id);
                                setDonors((p) => p.filter((x) => x.id !== d.id));
                                notify("ডোনার ডিলিট হয়েছে।");
                              }}
                              className="rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700"
                            >
                              ডিলিট
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4B. MEMBERS & MONTHLY HADIYA */}
          {tab === "members" && (
            <AdminMembersTab
              members={members}
              setMembers={setMembers}
              payments={memberPayments}
              setPayments={setMemberPayments}
              notify={notify}
            />
          )}

          {/* 5. BENEFICIARIES (Add + Edit + Delete) */}
          {tab === "beneficiaries" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const needs = benForm.needsText
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const payload = {
                      name: benForm.name,
                      guardian_name: benForm.guardian_name,
                      mobile: benForm.mobile,
                      area: benForm.area,
                      address: benForm.address,
                      category: benForm.category,
                      verification_status: benForm.verification_status,
                      family_members: benForm.family_members,
                      earning_members: benForm.earning_members,
                      monthly_income: benForm.monthly_income,
                      previous_aid_count: benForm.previous_aid_count,
                      has_debt: benForm.has_debt,
                      has_illness: benForm.has_illness,
                      has_disability: benForm.has_disability,
                      needs,
                      notes: benForm.notes,
                    };
                    if (editBenId) {
                      const updated = await adminUpdate<BeneficiaryRecord>(
                        "beneficiaries",
                        editBenId,
                        payload
                      );
                      setBeneficiaries((p) => p.map((x) => (x.id === editBenId ? updated : x)));
                      notify("উপকারভোগী তথ্য ও স্কোর আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<BeneficiaryRecord>("beneficiaries", payload);
                      setBeneficiaries((p) => [created, ...p]);
                      notify("উপকারভোগী সংরক্ষণ ও অগ্রাধিকার স্কোর হিসাব সম্পন্ন।");
                    }
                    setEditBenId(null);
                    setBenForm(emptyBenForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editBenId
                      ? "উপকারভোগী তথ্য এডিট করুন"
                      : "উপকারভোগী ডাটাবেজ (শুধুমাত্র এডমিনদের জন্য সংরক্ষিত)"}
                  </h2>
                  {editBenId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditBenId(null);
                        setBenForm(emptyBenForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    placeholder="নাম *"
                    value={benForm.name}
                    onChange={(e) => setBenForm({ ...benForm, name: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="পিতা / স্বামীর নাম"
                    value={benForm.guardian_name}
                    onChange={(e) => setBenForm({ ...benForm, guardian_name: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="মোবাইল"
                    value={benForm.mobile}
                    onChange={(e) => setBenForm({ ...benForm, mobile: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="পাড়া / এলাকা"
                    value={benForm.area}
                    onChange={(e) => setBenForm({ ...benForm, area: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={benForm.category}
                    onChange={(e) => setBenForm({ ...benForm, category: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="সাধারণ অসহায়">সাধারণ অসহায়</option>
                    <option value="বিধবা পরিবার">বিধবা পরিবার</option>
                    <option value="এতিম পরিবার">এতিম পরিবার</option>
                    <option value="বয়স্ক/অসহায়">বয়স্ক/অসহায়</option>
                    <option value="প্রতিবন্ধী পরিবার">প্রতিবন্ধী পরিবার</option>
                  </select>
                  <select
                    value={benForm.verification_status}
                    onChange={(e) =>
                      setBenForm({ ...benForm, verification_status: e.target.value })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="নতুন">নতুন</option>
                    <option value="যাচাই বাকি">যাচাই বাকি</option>
                    <option value="যাচাইকৃত">যাচাইকৃত</option>
                    <option value="অগ্রাধিকারপ্রাপ্ত">অগ্রাধিকারপ্রাপ্ত</option>
                    <option value="স্থগিত">স্থগিত</option>
                  </select>
                  <input
                    type="number"
                    placeholder="মাসিক আয় (৳)"
                    value={benForm.monthly_income}
                    onChange={(e) =>
                      setBenForm({ ...benForm, monthly_income: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="প্রয়োজন (খাদ্য, চিকিৎসা, যাকাত)"
                    value={benForm.needsText}
                    onChange={(e) => setBenForm({ ...benForm, needsText: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={benForm.has_debt}
                      onChange={(e) => setBenForm({ ...benForm, has_debt: e.target.checked })}
                    />
                    <span>ঋণ আছে</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={benForm.has_illness}
                      onChange={(e) => setBenForm({ ...benForm, has_illness: e.target.checked })}
                    />
                    <span>গুরুতর অসুস্থতা</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={benForm.has_disability}
                      onChange={(e) =>
                        setBenForm({ ...benForm, has_disability: e.target.checked })
                      }
                    />
                    <span>প্রতিবন্ধকতা</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                >
                  {editBenId ? "উপকারভোগী আপডেট করুন" : "উপকারভোগী সংরক্ষণ করুন"}
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="bg-emerald-50 font-bold text-emerald-950">
                    <tr>
                      <th className="px-4 py-3">অগ্রাধিকার স্কোর</th>
                      <th className="px-4 py-3">নাম ও এলাকা</th>
                      <th className="px-4 py-3">ক্যাটাগরি</th>
                      <th className="px-4 py-3">মাসিক আয়</th>
                      <th className="px-4 py-3">স্ট্যাটাস</th>
                      <th className="px-4 py-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {beneficiaries.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-extrabold text-emerald-700">
                          {b.priority_score}/100
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{b.name}</p>
                          <p className="text-slate-500">{b.area}</p>
                        </td>
                        <td className="px-4 py-3">{b.category}</td>
                        <td className="px-4 py-3">{formatBDT(b.monthly_income, "bn")}</td>
                        <td className="px-4 py-3">{b.verification_status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditBenId(b.id);
                                setBenForm({
                                  name: b.name,
                                  guardian_name: b.guardian_name,
                                  mobile: b.mobile,
                                  area: b.area,
                                  address: b.address,
                                  category: b.category,
                                  verification_status: b.verification_status,
                                  family_members: b.family_members,
                                  earning_members: b.earning_members,
                                  monthly_income: b.monthly_income,
                                  previous_aid_count: b.previous_aid_count,
                                  has_debt: b.has_debt,
                                  has_illness: b.has_illness,
                                  has_disability: b.has_disability,
                                  needsText: (b.needs || []).join(", "),
                                  notes: b.notes,
                                });
                              }}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800"
                            >
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminDelete("beneficiaries", b.id);
                                setBeneficiaries((p) => p.filter((x) => x.id !== b.id));
                                notify("ডিলিট সম্পন্ন।");
                              }}
                              className="rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700"
                            >
                              ডিলিট
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. ACCOUNTS (Add + Edit + Delete) */}
          {tab === "accounts" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editAccId) {
                      const updated = await adminUpdate<DonationAccount>(
                        "donation_accounts",
                        editAccId,
                        accForm
                      );
                      setAccounts((p) => p.map((x) => (x.id === editAccId ? updated : x)));
                      notify("পেমেন্ট একাউন্ট আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<DonationAccount>("donation_accounts", {
                        ...accForm,
                        display_order: accounts.length + 1,
                      });
                      setAccounts((p) => [...p, created]);
                      notify("নতুন পেমেন্ট একাউন্ট যুক্ত হয়েছে।");
                    }
                    setEditAccId(null);
                    setAccForm(emptyAccForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editAccId ? "দানের একাউন্ট এডিট করুন" : "দানের একাউন্ট যোগ করুন"}
                  </h2>
                  {editAccId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditAccId(null);
                        setAccForm(emptyAccForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <select
                    value={accForm.type}
                    onChange={(e) =>
                      setAccForm({
                        ...accForm,
                        type: e.target.value as "bkash" | "nagad" | "bank" | "card",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="bank">Bank</option>
                    <option value="card">Online Gateway</option>
                  </select>
                  <input
                    required
                    placeholder="লেবেল (যেমন: বিকাশ মার্চেন্ট - নাম)"
                    value={accForm.label_bn}
                    onChange={(e) => setAccForm({ ...accForm, label_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="একাউন্ট নম্বর"
                    value={accForm.account_number}
                    onChange={(e) => setAccForm({ ...accForm, account_number: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="একাউন্ট হোল্ডার"
                    value={accForm.holder_bn}
                    onChange={(e) => setAccForm({ ...accForm, holder_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="গেটওয়ে URL (ঐচ্ছিক)"
                    value={accForm.gateway_url}
                    onChange={(e) => setAccForm({ ...accForm, gateway_url: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadAssetToBucket("qr-codes", file);
                      setAccForm((p) => ({ ...p, qr_image: url }));
                      notify("QR কোড আপলোড সম্পন্ন।");
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <input
                    placeholder="নির্দেশনা (বাংলা)"
                    value={accForm.instruction_bn}
                    onChange={(e) => setAccForm({ ...accForm, instruction_bn: e.target.value })}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={accForm.active}
                      onChange={(e) => setAccForm({ ...accForm, active: e.target.checked })}
                    />
                    <span>সক্রিয় (ওয়েবসাইটে দেখাবে)</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                >
                  {editAccId ? "একাউন্ট আপডেট করুন" : "একাউন্ট সেভ করুন"}
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-2">
                {accounts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                  >
                    <div>
                      <p className="text-sm font-bold text-emerald-950">
                        {a.label_bn}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          ({a.active ? "সক্রিয়" : "নিষ্ক্রিয়"})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {a.account_number} • {a.holder_bn}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditAccId(a.id);
                          setAccForm({
                            type: a.type,
                            label_bn: a.label_bn,
                            label_en: a.label_en,
                            account_number: a.account_number,
                            holder_bn: a.holder_bn,
                            holder_en: a.holder_en,
                            instruction_bn: a.instruction_bn,
                            gateway_url: a.gateway_url,
                            qr_image: a.qr_image,
                            active: a.active,
                          });
                        }}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("donation_accounts", a.id);
                          setAccounts((p) => p.filter((x) => x.id !== a.id));
                          notify("একাউন্ট ডিলিট হয়েছে।");
                        }}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. FINANCIAL REPORTS (Add + Edit + Delete) */}
          {tab === "reports" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editReportId) {
                      const updated = await adminUpdate<FinancialReport>(
                        "financial_reports",
                        editReportId,
                        reportForm
                      );
                      setReports((p) => p.map((x) => (x.id === editReportId ? updated : x)));
                      notify("প্রতিবেদন আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<FinancialReport>(
                        "financial_reports",
                        reportForm
                      );
                      setReports((p) => [created, ...p]);
                      notify("নতুন আর্থিক প্রতিবেদন প্রকাশিত হয়েছে।");
                    }
                    setEditReportId(null);
                    setReportForm(emptyReportForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editReportId ? "আর্থিক প্রতিবেদন এডিট করুন" : "আর্থিক ও অডিট প্রতিবেদন প্রকাশ (/transparency)"}
                  </h2>
                  {editReportId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditReportId(null);
                        setReportForm(emptyReportForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    required
                    placeholder="প্রতিবেদনের শিরোনাম (বাংলা) *"
                    value={reportForm.title_bn}
                    onChange={(e) => setReportForm({ ...reportForm, title_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Report Title (English)"
                    value={reportForm.title_en}
                    onChange={(e) => setReportForm({ ...reportForm, title_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="সময়কাল (যেমন: Q1 2026)"
                    value={reportForm.period_label}
                    onChange={(e) => setReportForm({ ...reportForm, period_label: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="মোট আয় (৳)"
                    value={reportForm.total_income}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, total_income: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="মোট ব্যয় (৳)"
                    value={reportForm.total_expense}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, total_expense: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadAssetToBucket("financial-reports", file);
                      setReportForm((p) => ({ ...p, pdf_url: url }));
                      notify("PDF আপলোড সম্পন্ন।");
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="সংক্ষিপ্ত বিবরণ"
                  value={reportForm.summary_bn}
                  onChange={(e) => setReportForm({ ...reportForm, summary_bn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                >
                  {editReportId ? "প্রতিবেদন আপডেট করুন" : "প্রতিবেদন প্রকাশ করুন"}
                </button>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                  >
                    <div>
                      <p className="text-sm font-bold text-emerald-950">{r.title_bn}</p>
                      <p className="text-xs text-slate-500">
                        {r.period_label} • ব্যয়: {formatBDT(r.total_expense, "bn")}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditReportId(r.id);
                          setReportForm({
                            title_bn: r.title_bn,
                            title_en: r.title_en,
                            report_type: r.report_type,
                            period_label: r.period_label,
                            total_income: r.total_income,
                            total_expense: r.total_expense,
                            summary_bn: r.summary_bn,
                            summary_en: r.summary_en,
                            pdf_url: r.pdf_url,
                            published: r.published,
                          });
                        }}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("financial_reports", r.id);
                          setReports((p) => p.filter((x) => x.id !== r.id));
                          notify("প্রতিবেদন ডিলিট হয়েছে।");
                        }}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. LIBRARY (Add + Edit + Delete) */}
          {tab === "library" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editBookId) {
                      const updated = await adminUpdate<BookItem>("books", editBookId, bookForm);
                      setBooks((p) => p.map((x) => (x.id === editBookId ? updated : x)));
                      notify("বইয়ের তথ্য আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<BookItem>("books", bookForm);
                      setBooks((p) => [created, ...p]);
                      notify("নতুন বই যুক্ত হয়েছে।");
                    }
                    setEditBookId(null);
                    setBookForm(emptyBookForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editBookId ? "বইয়ের তথ্য এডিট করুন" : "লাইব্রেরিতে বই যোগ করুন"}
                  </h2>
                  {editBookId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditBookId(null);
                        setBookForm(emptyBookForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    placeholder="বইয়ের নাম *"
                    value={bookForm.name_bn}
                    onChange={(e) => setBookForm({ ...bookForm, name_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="লেখকের নাম"
                    value={bookForm.author_bn}
                    onChange={(e) => setBookForm({ ...bookForm, author_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="ক্যাটাগরি"
                    value={bookForm.category_bn}
                    onChange={(e) => setBookForm({ ...bookForm, category_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={bookForm.status}
                    onChange={(e) =>
                      setBookForm({
                        ...bookForm,
                        status: e.target.value as "available" | "unavailable",
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="available">উপলব্ধ (Available)</option>
                    <option value="unavailable">সংগ্রহে নেই (Unavailable)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                >
                  {editBookId ? "বই আপডেট করুন" : "বই সেভ করুন"}
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-3">
                {books.map((b) => (
                  <div key={b.id} className="rounded-2xl border bg-white p-4 shadow-xs">
                    <p className="font-bold text-emerald-950">{b.name_bn}</p>
                    <p className="text-xs text-slate-500">
                      {b.author_bn} • {b.status === "available" ? "উপলব্ধ" : "নেই"}
                    </p>
                    <div className="mt-3 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditBookId(b.id);
                          setBookForm({
                            name_bn: b.name_bn,
                            name_en: b.name_en,
                            author_bn: b.author_bn,
                            category_bn: b.category_bn,
                            language: b.language,
                            quantity: b.quantity,
                            status: b.status,
                            description_bn: b.description_bn,
                          });
                        }}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("books", b.id);
                          setBooks((p) => p.filter((x) => x.id !== b.id));
                          notify("বই ডিলিট হয়েছে।");
                        }}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. SHURA (Add + Edit + Delete) */}
          {tab === "shura" && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    if (editShuraId) {
                      const updated = await adminUpdate<ShuraMember>(
                        "shura_members",
                        editShuraId,
                        shuraForm
                      );
                      setShura((p) => p.map((x) => (x.id === editShuraId ? updated : x)));
                      notify("শূরা সদস্যের তথ্য আপডেট হয়েছে।");
                    } else {
                      const created = await adminCreate<ShuraMember>("shura_members", shuraForm);
                      setShura((p) => [...p, created]);
                      notify("শূরা সদস্য যুক্ত হয়েছে।");
                    }
                    setEditShuraId(null);
                    setShuraForm(emptyShuraForm);
                  } catch (err) {
                    notify(String(err), "err");
                  }
                }}
                className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-emerald-950">
                    {editShuraId ? "শূরা সদস্য এডিট করুন" : "শূরা সদস্য যোগ করুন"}
                  </h2>
                  {editShuraId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditShuraId(null);
                        setShuraForm(emptyShuraForm);
                      }}
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    placeholder="সদস্যের নাম (বাংলা) *"
                    value={shuraForm.name_bn}
                    onChange={(e) => setShuraForm({ ...shuraForm, name_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Name (English)"
                    value={shuraForm.name_en}
                    onChange={(e) => setShuraForm({ ...shuraForm, name_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="পদ / পদবি (বাংলা)"
                    value={shuraForm.position_bn}
                    onChange={(e) => setShuraForm({ ...shuraForm, position_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Position (English)"
                    value={shuraForm.position_en}
                    onChange={(e) => setShuraForm({ ...shuraForm, position_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="রোল (আমির / সচিব / জিম্মাদার / সদস্য)"
                    value={shuraForm.role_bn}
                    onChange={(e) => setShuraForm({ ...shuraForm, role_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="ফোন নাম্বার"
                    value={shuraForm.phone}
                    onChange={(e) => setShuraForm({ ...shuraForm, phone: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="ফেসবুক প্রোফাইল লিংক (URL)"
                    value={shuraForm.facebook_url}
                    onChange={(e) => setShuraForm({ ...shuraForm, facebook_url: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="সেশন (যেমন: ২০২৬)"
                    value={shuraForm.session_label}
                    onChange={(e) => setShuraForm({ ...shuraForm, session_label: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    max={21}
                    placeholder="প্রদর্শনের ক্রম (১-২১)"
                    value={shuraForm.display_order}
                    onChange={(e) =>
                      setShuraForm({ ...shuraForm, display_order: Number(e.target.value) })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const url = await uploadAssetToBucket("shura-photos", file);
                        setShuraForm((p) => ({ ...p, photo_url: url }));
                        notify("সদস্যের ছবি আপলোড সম্পন্ন হয়েছে।");
                      } catch (err) {
                        notify(String(err), "err");
                      }
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs sm:col-span-2"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    placeholder="দায়িত্ব ও পরিচিতি (বাংলা)"
                    value={shuraForm.bio_bn}
                    onChange={(e) => setShuraForm({ ...shuraForm, bio_bn: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Responsibility (English)"
                    value={shuraForm.bio_en}
                    onChange={(e) => setShuraForm({ ...shuraForm, bio_en: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={shuraForm.is_featured}
                      onChange={(e) =>
                        setShuraForm({ ...shuraForm, is_featured: e.target.checked })
                      }
                    />
                    <span>প্রধান ৩/৪ জনের তালিকায় দেখান (Featured)</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={shuraForm.active}
                      onChange={(e) => setShuraForm({ ...shuraForm, active: e.target.checked })}
                    />
                    <span>সক্রিয় (ওয়েবসাইটে দেখাবে)</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
                >
                  {editShuraId ? "সদস্য আপডেট করুন" : "সদস্য সেভ করুন"}
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-3">
                {shura.map((m) => (
                  <div key={m.id} className="rounded-2xl border bg-white p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-emerald-950">{m.name_bn}</p>
                      {m.is_featured && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          প্রধান
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      {m.position_bn} • ক্রম: {m.display_order}
                    </p>
                    {m.phone && <p className="mt-1 text-xs text-slate-500">ফোন: {m.phone}</p>}
                    {m.facebook_url && (
                      <p className="truncate text-[11px] text-blue-600">{m.facebook_url}</p>
                    )}
                    <div className="mt-3 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditShuraId(m.id);
                          setShuraForm({
                            name_bn: m.name_bn,
                            name_en: m.name_en,
                            position_bn: m.position_bn,
                            position_en: m.position_en,
                            role_bn: m.role_bn,
                            session_label: m.session_label,
                            display_order: m.display_order,
                            active: m.active,
                            is_featured: Boolean(m.is_featured),
                            phone: m.phone || "",
                            facebook_url: m.facebook_url || "",
                            photo_url: m.photo_url,
                            bio_bn: m.bio_bn,
                            bio_en: m.bio_en,
                          });
                        }}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("shura_members", m.id);
                          setShura((p) => p.filter((x) => x.id !== m.id));
                          notify("শূরা সদস্য ডিলিট হয়েছে।");
                        }}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700"
                      >
                        ডিলিট
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. REMINDERS */}
          {tab === "reminders" && (
            <RemindersTab reminders={reminders} setReminders={setReminders} notify={notify} />
          )}

          {/* 11. SETTINGS / TEXT EDITOR */}
          {tab === "settings" && (
            <SettingsTab initialSettings={initialSettings} notify={notify} />
          )}

          {/* 12. INBOX */}
          {tab === "inbox" && (
            <InboxTab messages={messages} setMessages={setMessages} notify={notify} />
          )}

          {/* 13. AUDIT LOGS & BACKUP */}
          {tab === "audit" && (
            <AuditBackupTab
              logs={logs}
              snapshot={{
                projects,
                newsPosts,
                donations,
                donors,
                beneficiaries,
                accounts,
                reports,
                books,
                shura,
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

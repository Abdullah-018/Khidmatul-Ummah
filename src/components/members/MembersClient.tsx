"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  HandCoins,
  Printer,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import type { DonationAccount, MemberPaymentRecord } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatDate } from "@/lib/format";
import {
  computeMemberLedger,
  formatMonthLabel,
  getCurrentYearMonth,
  listYearMonths,
} from "@/lib/membership";

interface MemberSummaryResponse {
  found: boolean;
  preview?: boolean;
  message?: string;
  member?: {
    member_code: string;
    masked_name: string;
    monthly_fee: number;
    joined_month: string;
    status: string;
  };
  payments?: Pick<
    MemberPaymentRecord,
    "receipt_no" | "billing_month" | "amount" | "status" | "paid_at"
  >[];
}

interface GeneratedHadiyaReceipt {
  receipt_no: string;
  member_code: string;
  masked_name: string;
  billing_month: string;
  amount: number;
  fund: string;
  payment_method: string;
  transaction_id?: string;
  status: string;
  paid_at: string;
}

export function MembersClient({ accounts }: { accounts: DonationAccount[] }) {
  const { locale, t } = useLanguage();
  const activeAccounts = accounts.filter((a) => a.active);
  const displayAccounts = activeAccounts.length ? activeAccounts : accounts;
  const currentMonth = getCurrentYearMonth();

  const [tab, setTab] = useState<"register" | "pay" | "track">("register");

  // Tab 1: Member Registration
  const [name, setName] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [profession, setProfession] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("200");
  const [joinedMonth, setJoinedMonth] = useState(currentMonth);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [registeredMember, setRegisteredMember] = useState<{
    member_code: string;
    name: string;
    mobile: string;
    monthly_fee: number;
    joined_month: string;
    status: string;
    persisted: boolean;
  } | null>(null);

  // Tab 2: Monthly Hadiya Payment
  const [payIdentifier, setPayIdentifier] = useState("");
  const [billingMonth, setBillingMonth] = useState(currentMonth);
  const [payAmount, setPayAmount] = useState("200");
  const [selectedAccountId, setSelectedAccountId] = useState(displayAccounts[0]?.id || "");
  const [txId, setTxId] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState("");
  const [hadiyaReceipt, setHadiyaReceipt] = useState<{
    receipt: GeneratedHadiyaReceipt;
    persisted: boolean;
  } | null>(null);

  // Tab 3: Due Tracker Lookup
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupYear, setLookupYear] = useState(new Date().getFullYear());
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<MemberSummaryResponse | null>(null);

  const selectedAccount =
    displayAccounts.find((a) => a.id === selectedAccountId) || displayAccounts[0];

  const handleCopy = async (acc: DonationAccount) => {
    try {
      await navigator.clipboard.writeText(acc.account_number.replace(/\s+/g, ""));
      setCopiedId(acc.id);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    const fee = Number(monthlyFee);
    if (!name.trim() || !mobile.trim() || !Number.isFinite(fee) || fee <= 0) {
      setRegError(
        t(
          "নাম, মোবাইল নম্বর এবং মাসিক হাদিয়ার সঠিক পরিমাণ দিন।",
          "Please enter your name, mobile number, and monthly contribution amount."
        )
      );
      return;
    }

    setRegLoading(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          guardian_name: guardianName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          address: address.trim(),
          profession: profession.trim(),
          monthly_fee: fee,
          joined_month: joinedMonth,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setRegError(json.error || t("আবেদন জমা দেওয়া যায়নি।", "Could not submit application."));
        return;
      }
      setRegisteredMember({ ...json.member, persisted: Boolean(json.persisted) });
      setPayIdentifier(json.member.member_code);
      setPayAmount(String(json.member.monthly_fee));
      setBillingMonth(json.member.joined_month);
    } catch {
      setRegError(t("নেটওয়ার্ক সমস্যা হয়েছে।", "Network error."));
    } finally {
      setRegLoading(false);
    }
  };

  const handlePayHadiya = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError("");
    const numericAmount = Number(payAmount);
    if (!payIdentifier.trim() || !billingMonth || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPayError(
        t(
          "সদস্য কোড বা মোবাইল নম্বর, মাস এবং হাদিয়ার পরিমাণ সঠিকভাবে দিন।",
          "Please provide member ID/mobile, billing month, and valid amount."
        )
      );
      return;
    }

    setPayLoading(true);
    try {
      const res = await fetch("/api/members/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: payIdentifier.trim(),
          billing_month: billingMonth,
          amount: numericAmount,
          payment_method: selectedAccount ? selectedAccount.label_bn : "",
          account_number: selectedAccount ? selectedAccount.account_number : "",
          transaction_id: txId.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPayError(json.error || t("হাদিয়া জমা করা যায়নি।", "Payment submission failed."));
        return;
      }
      setHadiyaReceipt({ receipt: json.receipt, persisted: Boolean(json.persisted) });
    } catch {
      setPayError(t("নেটওয়ার্ক সমস্যা হয়েছে।", "Network error."));
    } finally {
      setPayLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/members/payments?identifier=${encodeURIComponent(lookupQuery.trim())}`
      );
      const json = await res.json();
      setLookupResult(json);
    } catch {
      setLookupResult({ found: false });
    } finally {
      setLookupLoading(false);
    }
  };

  const ledger = useMemo(() => {
    if (!lookupResult?.found || !lookupResult.member) return null;
    return computeMemberLedger(
      lookupResult.member.joined_month,
      lookupResult.member.monthly_fee,
      lookupResult.payments || [],
      currentMonth
    );
  }, [lookupResult, currentMonth]);

  const feePresets = [100, 200, 500, 1000, 2000];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="no-print islamic-pattern rounded-3xl p-8 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#8ef066]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {t("সাধারণ ফান্ড • নিয়মিত মাসিক হাদিয়া", "General Fund • Monthly Member Hadiya")}
              </span>
            </span>
            <h1 className="text-3xl font-bold sm:text-4xl">
              {t("সদস্য ফর্ম ও মাসিক হাদিয়া ব্যবস্থাপনা", "Membership Form & Monthly Hadiya Portal")}
            </h1>
            <p className="text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              {t(
                "ফাউন্ডেশনের নিয়মিত সদস্য হয়ে আপনার সামর্থ্য ও ইচ্ছা অনুযায়ী মাসিক হাদিয়া নির্ধারণ করুন। সদস্যদের সকল মাসিক হাদিয়া সরাসরি 'সাধারণ ফান্ডে' জমা হয় এবং প্রতিটি মাসের জমা ও বকেয়ার (Due) স্বচ্ছ রসিদ ও ট্র্যাকিং সংরক্ষিত থাকে।",
                "Become a regular member by choosing a monthly contribution suited to your means. All member contributions go directly into the General Fund with full monthly paid/due tracking and verifiable receipts."
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-white/10 p-1.5 backdrop-blur-xs">
            {[
              {
                id: "register",
                icon: <UserPlus className="h-3.5 w-3.5" />,
                label: t("সদস্য ফর্ম", "Member Form"),
              },
              {
                id: "pay",
                icon: <HandCoins className="h-3.5 w-3.5" />,
                label: t("হাদিয়া জমা ও রসিদ", "Pay Hadiya"),
              },
              {
                id: "track",
                icon: <CalendarCheck2 className="h-3.5 w-3.5" />,
                label: t("জমা ও ডিউ দেখুন", "Check Dues"),
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as "register" | "pay" | "track")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  tab === item.id
                    ? "bg-[#4ec424] text-emerald-950"
                    : "text-white hover:bg-white/15"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB 1: MEMBER REGISTRATION FORM */}
      {tab === "register" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleRegister}
            className="space-y-5 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
          >
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                {t("নতুন সদস্য আবেদন ফর্ম", "Member Registration Form")}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t(
                  "সদস্য হওয়ার পর আপনার মাসিক হাদিয়া সাধারণ ফান্ডের জনকল্যাণমূলক কাজে ব্যয় হবে।",
                  "Upon joining, your monthly pledge supports General Fund humanitarian and community programs."
                )}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("সদস্যের পূর্ণ নাম *", "Full Name *")}
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("আপনার পূর্ণ নাম", "Your full name")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("পিতা / অভিভাবকের নাম", "Father / Guardian Name")}
                </span>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder={t("পিতার নাম", "Father's name")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("মোবাইল নম্বর *", "Mobile Number *")}
                </span>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("ইমেইল (ঐচ্ছিক)", "Email (Optional)")}
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("পেশা (ঐচ্ছিক)", "Profession (Optional)")}
                </span>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder={t("ছাত্র, ব্যবসায়ী, চাকরিজীবী...", "Student, Business, Job...")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("কোন মাস থেকে শুরু *", "Starting Month *")}
                </span>
                <input
                  type="month"
                  required
                  value={joinedMonth}
                  onChange={(e) => setJoinedMonth(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {t("ঠিকানা / গ্রাম / পাড়া", "Address / Village")}
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t("গ্রাম, ডাকঘর, থানা, জেলা", "Village, Post, Thana, District")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </label>

            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                {t(
                  "মাসিক নির্ধারিত ফি / হাদিয়া (আপনার ইচ্ছা ও সামর্থ্য অনুযায়ী) *",
                  "Monthly Hadiya / Fee (Choose Your Comfortable Amount) *"
                )}
              </span>
              <div className="mb-3 flex flex-wrap gap-2">
                {feePresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMonthlyFee(String(preset))}
                    className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                      Number(monthlyFee) === preset
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100"
                    }`}
                  >
                    {formatBDT(preset, locale)}/{t("মাস", "mo")}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={10}
                required
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-bold text-emerald-950 outline-none focus:border-emerald-600"
              />
            </div>

            {regError && (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {regError}
              </p>
            )}

            <button
              type="submit"
              disabled={regLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>
                {regLoading
                  ? t("সদস্য নিবন্ধন হচ্ছে...", "Submitting...")
                  : t("সদস্য ফর্ম জমা দিন", "Submit Membership Form")}
              </span>
            </button>
          </form>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-emerald-950/10 bg-emerald-50/70 p-6 space-y-3">
              <h3 className="text-base font-bold text-emerald-950">
                {t("সদস্যপদের নিয়মাবলি ও হিসাব", "Membership Policy & Accounting")}
              </h3>
              <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
                <li>
                  {t(
                    "আপনার সামর্থ্য অনুযায়ী যেকোনো মাসিক হাদিয়া (যেমন: ৳১০০, ৳২০০, ৳৫০০ বা বেশি) নির্ধারণ করতে পারবেন।",
                    "Set any monthly amount based on your capacity (e.g. ৳100, ৳200, ৳500 or more)."
                  )}
                </li>
                <li>
                  {t(
                    "সদস্যদের সকল মাসিক হাদিয়া সরাসরি ফাউন্ডেশনের 'সাধারণ ফান্ডে' জমা হয়।",
                    "All member monthly fees are credited directly to the foundation's General Fund."
                  )}
                </li>
                <li>
                  {t(
                    "প্রতি মাসের জমা ও বকেয়ার (Due) হিসাব সদস্য কোড বা মোবাইল নম্বর দিয়ে যেকোনো সময় দেখতে পারবেন।",
                    "Check paid and due months anytime using your Member Code or mobile number."
                  )}
                </li>
              </ul>
            </div>

            {registeredMember && (
              <div className="rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-700">
                      {t("সদস্য আবেদন সফল হয়েছে", "Membership Submitted")}
                    </p>
                    <h3 className="text-lg font-bold text-emerald-950">{registeredMember.name}</h3>
                  </div>
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>

                <dl className="space-y-2 rounded-2xl bg-emerald-50/60 p-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("সদস্য কোড:", "Member Code:")}</dt>
                    <dd className="font-mono font-bold text-emerald-950">
                      {registeredMember.member_code}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("মাসিক হাদিয়া:", "Monthly Hadiya:")}</dt>
                    <dd className="font-bold text-emerald-800">
                      {formatBDT(registeredMember.monthly_fee, locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("শুরুর মাস:", "Start Month:")}</dt>
                    <dd>{formatMonthLabel(registeredMember.joined_month, locale)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("তহবিল:", "Credited Fund:")}</dt>
                    <dd className="font-bold">{t("সাধারণ ফান্ড", "General Fund")}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setTab("pay")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <HandCoins className="h-4 w-4" />
                  <span>{t("প্রথম মাসের হাদিয়া জমা দিন", "Pay First Month Hadiya")}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PAY MONTHLY HADIYA & RECEIPT */}
      {tab === "pay" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handlePayHadiya}
            className="no-print space-y-5 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
          >
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                {t("মাসিক হাদিয়া জমা ও রসিদ সংগ্রহ", "Submit Monthly Hadiya & Get Receipt")}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t(
                  "এই টাকা স্বয়ংক্রিয়ভাবে 'সাধারণ ফান্ডে' আপনার নির্ধারিত মাসের হিসেবে যুক্ত হবে।",
                  "Automatically credited to the General Fund for your selected billing month."
                )}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("সদস্য কোড বা মোবাইল নম্বর *", "Member Code or Mobile *")}
                </span>
                <input
                  type="text"
                  required
                  value={payIdentifier}
                  onChange={(e) => setPayIdentifier(e.target.value)}
                  placeholder="KU-MEM-1001 / 01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("কোন মাসের হাদিয়া *", "Billing Month *")}
                </span>
                <input
                  type="month"
                  required
                  value={billingMonth}
                  onChange={(e) => setBillingMonth(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("হাদিয়ার পরিমাণ (টাকা) *", "Amount (BDT) *")}
                </span>
                <input
                  type="number"
                  min={1}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-emerald-950 outline-none focus:border-emerald-600"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("ট্রানজেকশন আইডি / রেফারেন্স", "Transaction ID / Reference")}
                </span>
                <input
                  type="text"
                  value={txId}
                  onChange={(e) => setTxId(e.target.value)}
                  placeholder={t("টাকা পাঠানোর পর TxID", "Enter TxID after sending")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                {t("পেমেন্ট একাউন্ট নির্বাচন করুন", "Select Payment Account")}
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {displayAccounts.map((acc) => {
                  const selected = acc.id === selectedAccount?.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccountId(acc.id)}
                      className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                        selected
                          ? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/20"
                          : "border-slate-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <span className="text-xs font-bold text-emerald-950">
                        {pickText(locale, acc.label_bn, acc.label_en)}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-emerald-700">
                        {acc.account_number}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {payError && (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {payError}
              </p>
            )}

            <button
              type="submit"
              disabled={payLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
            >
              <HandCoins className="h-4 w-4" />
              <span>
                {payLoading
                  ? t("রসিদ তৈরি হচ্ছে...", "Processing...")
                  : t("হাদিয়া জমা দিন ও রসিদ তৈরি করুন", "Submit Hadiya & Generate Receipt")}
              </span>
            </button>
          </form>

          <div className="space-y-6 lg:col-span-5">
            {selectedAccount && (
              <div className="no-print rounded-3xl border border-emerald-950/10 bg-emerald-50/70 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {t("পেমেন্ট একাউন্ট", "Account Details")}
                </p>
                <h3 className="mt-1 text-base font-bold text-emerald-950">
                  {pickText(locale, selectedAccount.label_bn, selectedAccount.label_en)}
                </h3>
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-white p-3.5">
                  <div>
                    <p className="text-xs text-slate-500">
                      {pickText(locale, selectedAccount.holder_bn, selectedAccount.holder_en)}
                    </p>
                    <p className="text-base font-extrabold text-emerald-950">
                      {selectedAccount.account_number}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedAccount)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"
                  >
                    {copiedId === selectedAccount.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{t("কপি", "Copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t("কপি", "Copy")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {hadiyaReceipt && (
              <section className="rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <img src="/images/logo.png" alt="Logo" className="h-10 w-10 rounded-full" />
                    <div>
                      <h3 className="text-base font-bold text-emerald-950">
                        {t("মাসিক হাদিয়া রসিদ", "Monthly Hadiya Receipt")}
                      </h3>
                      <p className="text-xs font-semibold text-emerald-700">
                        {hadiyaReceipt.receipt.fund}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("রসিদ নম্বর:", "Receipt No:")}</dt>
                    <dd className="font-mono font-bold text-emerald-950">
                      {hadiyaReceipt.receipt.receipt_no}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("সদস্য কোড:", "Member Code:")}</dt>
                    <dd className="font-semibold">{hadiyaReceipt.receipt.member_code}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("মাস:", "Billing Month:")}</dt>
                    <dd className="font-bold text-emerald-800">
                      {formatMonthLabel(hadiyaReceipt.receipt.billing_month, locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("তহবিল:", "Fund:")}</dt>
                    <dd className="font-semibold">{hadiyaReceipt.receipt.fund}</dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-2">
                    <dt className="font-bold text-emerald-950">{t("পরিমাণ:", "Amount:")}</dt>
                    <dd className="text-lg font-extrabold text-emerald-700">
                      {formatBDT(hadiyaReceipt.receipt.amount, locale)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>{t("রসিদ প্রিন্ট / PDF সংরক্ষণ", "Print / Save PDF")}</span>
                </button>
              </section>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CHECK PAID & DUE MONTHS */}
      {tab === "track" && (
        <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                {t("সদস্যদের মাসিক জমা ও বকেয়া (Due) ট্র্যাকিং", "Monthly Paid & Due Tracker")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t(
                  "আপনার সদস্য কোড (KU-MEM-...) অথবা মোবাইল নম্বর দিয়ে কোন মাসে জমা হয়েছে ও কোন মাস বাকি আছে তা দেখুন।",
                  "Enter your Member Code or mobile number to view paid and due months."
                )}
              </p>
            </div>
            <select
              value={lookupYear}
              onChange={(e) => setLookupYear(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-emerald-950"
            >
              {[2025, 2026, 2027].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder={t("সদস্য কোড বা মোবাইল নম্বর লিখুন...", "Enter Member Code or Mobile...")}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              <span>{lookupLoading ? t("খুঁজছে...", "Checking...") : t("হিসাব দেখুন", "Check Status")}</span>
            </button>
          </form>

          {lookupResult && !lookupResult.found && (
            <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              {lookupResult.message ||
                t(
                  "এই কোড বা মোবাইল নম্বরে কোনো নিবন্ধিত সদস্য পাওয়া যায়নি।",
                  "No member found matching this code or mobile number."
                )}
            </p>
          )}

          {lookupResult?.found && lookupResult.member && ledger && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs text-slate-500">{t("সদস্য", "Member")}</p>
                  <p className="mt-1 font-bold text-emerald-950">
                    {lookupResult.member.masked_name} ({lookupResult.member.member_code})
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs text-slate-500">{t("মাসিক নির্ধারিত", "Monthly Fee")}</p>
                  <p className="mt-1 font-bold text-emerald-950">
                    {formatBDT(lookupResult.member.monthly_fee, locale)}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-100/70 p-4">
                  <p className="text-xs text-emerald-900">{t("মোট জমা (সাধারণ ফান্ড)", "Total Paid")}</p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-900">
                    {formatBDT(ledger.totalPaid, locale)}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-50 p-4">
                  <p className="text-xs text-amber-900">{t("মোট বকেয়া (Due)", "Total Due")}</p>
                  <p className="mt-1 text-lg font-extrabold text-amber-800">
                    {formatBDT(ledger.totalDue, locale)}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {listYearMonths(lookupYear).map((ym) => {
                  const payment = ledger.byMonth.get(ym);
                  const beforeJoin = ym < lookupResult.member!.joined_month;
                  const isFuture = ym > currentMonth;
                  const isPaid = payment?.status === "Verified";
                  const isPending = payment?.status === "Pending";
                  const isDue = !beforeJoin && !isFuture && !isPaid && !isPending;

                  return (
                    <div
                      key={ym}
                      className={`rounded-2xl border p-4 text-xs ${
                        isPaid
                          ? "border-emerald-300 bg-emerald-50"
                          : isPending
                            ? "border-sky-300 bg-sky-50"
                            : isDue
                              ? "border-amber-300 bg-amber-50"
                              : "border-slate-100 bg-slate-50 text-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">
                          {formatMonthLabel(ym, locale)}
                        </span>
                        <span className="font-bold">
                          {isPaid
                            ? t("জমা হয়েছে", "Paid")
                            : isPending
                              ? t("যাচাই বাকি", "Pending")
                              : isDue
                                ? t("বকেয়া (Due)", "Due")
                                : beforeJoin
                                  ? "-"
                                  : t("আগামী", "Upcoming")}
                        </span>
                      </div>
                      {payment && (
                        <p className="mt-1 text-[11px] text-slate-600">
                          {formatBDT(payment.amount, locale)} • {formatDate(payment.paid_at, locale)}
                        </p>
                      )}
                      {isDue && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayIdentifier(lookupResult.member!.member_code);
                            setBillingMonth(ym);
                            setPayAmount(String(lookupResult.member!.monthly_fee));
                            setTab("pay");
                          }}
                          className="mt-2 w-full rounded-lg bg-amber-600 py-1.5 font-bold text-white hover:bg-amber-700"
                        >
                          {t("হাদিয়া জমা দিন", "Pay Now")}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

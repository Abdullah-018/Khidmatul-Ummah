"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HeartHandshake,
  Printer,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { DonationAccount } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatDate } from "@/lib/format";

interface GeneratedReceipt {
  receipt_no: string;
  fund: string;
  frequency: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
  donor_name: string;
  mobile: string;
  transaction_id?: string;
}

export function DonateClient({
  accounts,
  initialFund = "",
  initialAmount = "",
  initialProject = "",
}: {
  accounts: DonationAccount[];
  initialFund?: string;
  initialAmount?: string;
  initialProject?: string;
}) {
  const { locale, t } = useLanguage();
  const activeAccounts = accounts.filter((a) => a.active);
  const displayAccounts = activeAccounts.length ? activeAccounts : accounts;

  const defaultFund =
    initialProject
      ? initialProject
      : initialFund === "zakat"
        ? "যাকাত ফান্ড"
        : "সাধারণ ফান্ড";

  const [mode, setMode] = useState<"donate" | "verify">("donate");
  const [fund, setFund] = useState(defaultFund);
  const [frequency, setFrequency] = useState<"one_time" | "monthly">("one_time");
  const [amount, setAmount] = useState(initialAmount || "1000");
  const [donorName, setDonorName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [txId, setTxId] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState(displayAccounts[0]?.id || "");
  const [copiedId, setCopiedId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [receipt, setReceipt] = useState<GeneratedReceipt | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);

  // Receipt Verification State
  const [verifyQuery, setVerifyQuery] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    checked: boolean;
    found: boolean;
    message?: string;
    receipt?: {
      receipt_no: string;
      fund: string;
      amount: number;
      payment_method: string;
      status: string;
      created_at: string;
      masked_donor_name: string;
    };
  } | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const numericAmount = Number(amount);
    if (!donorName.trim() || !mobile.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg(
        t(
          "অনুগ্রহ করে দাতার নাম, মোবাইল নম্বর এবং সঠিক পরিমাণ লিখুন।",
          "Please enter donor name, mobile number, and a valid amount."
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fund,
          frequency,
          amount: numericAmount,
          donor_name: donorName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          address: address.trim(),
          transaction_id: txId.trim(),
          payment_method: selectedAccount ? selectedAccount.label_bn : "",
          account_number: selectedAccount ? selectedAccount.account_number : "",
          account_holder: selectedAccount ? selectedAccount.holder_bn : "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || t("দান জমা দেওয়া যায়নি।", "Could not submit donation."));
        return;
      }
      setReceipt(json.receipt);
      setPersisted(Boolean(json.persisted));
    } catch {
      setErrorMsg(t("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।", "Network error. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyQuery.trim()) return;
    setVerifyLoading(true);
    try {
      const res = await fetch(
        `/api/receipts/verify?receipt_no=${encodeURIComponent(verifyQuery.trim())}`
      );
      const json = await res.json();
      setVerifyResult({
        checked: true,
        found: Boolean(json.found),
        message: json.message,
        receipt: json.receipt,
      });
    } catch {
      setVerifyResult({ checked: true, found: false });
    } finally {
      setVerifyLoading(false);
    }
  };

  const presetAmounts = [500, 1000, 2500, 5000, 10000];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="no-print flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:flex-row sm:items-end sm:p-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            {t("আমানত ও সহায়তা", "Give With Trust")}
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {t("দান করুন ও রসিদ যাচাই করুন", "Donate & Verify Your Receipt")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/90">
            {t(
              "ধারা ১৪–১৫ অনুযায়ী যাকাত, সদকা ও সাধারণ তহবিলের অর্থ সম্পূর্ণ পৃথকভাবে সংরক্ষণ ও ব্যয় করা হয়।",
              "Under Articles 14–15, Zakat, Sadaqah, and General Welfare funds are maintained in strictly separate ledgers."
            )}
          </p>
        </div>

        <div className="inline-flex shrink-0 rounded-full bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setMode("donate")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              mode === "donate" ? "bg-[#4ec424] text-emerald-950" : "text-white hover:bg-white/10"
            }`}
          >
            {t("দান ফর্ম", "Make a Donation")}
          </button>
          <button
            type="button"
            onClick={() => setMode("verify")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              mode === "verify" ? "bg-[#4ec424] text-emerald-950" : "text-white hover:bg-white/10"
            }`}
          >
            {t("রসিদ যাচাই", "Verify Receipt")}
          </button>
        </div>
      </div>

      {mode === "verify" ? (
        <section id="verify" className="mx-auto max-w-2xl rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-emerald-950">
            {t("রসিদ নম্বর দিয়ে অনুদানের অবস্থা দেখুন", "Verify Donation Receipt Status")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t(
              "রসিদ নম্বর (যেমন: KU-20260410-4821) লিখে আপনার দানের অনুমোদন অবস্থা যাচাই করুন।",
              "Enter your receipt number (e.g. KU-20260410-4821) to check verification status."
            )}
          </p>
          <form onSubmit={handleVerify} className="mt-5 flex gap-3">
            <input
              type="text"
              value={verifyQuery}
              onChange={(e) => setVerifyQuery(e.target.value)}
              placeholder="KU-2026..."
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={verifyLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              <span>{verifyLoading ? t("খুঁজছে...", "Checking...") : t("যাচাই করুন", "Verify")}</span>
            </button>
          </form>

          {verifyResult?.checked && (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
              {verifyResult.found && verifyResult.receipt ? (
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">{t("রসিদ নম্বর", "Receipt No")}</dt>
                    <dd className="font-bold text-emerald-950">{verifyResult.receipt.receipt_no}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("স্ট্যাটাস", "Status")}</dt>
                    <dd className="font-bold text-emerald-700">{verifyResult.receipt.status}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("দাতা", "Donor")}</dt>
                    <dd className="font-semibold">{verifyResult.receipt.masked_donor_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("পরিমাণ", "Amount")}</dt>
                    <dd className="font-bold text-emerald-950">
                      {formatBDT(verifyResult.receipt.amount, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("ফান্ড", "Fund")}</dt>
                    <dd>{verifyResult.receipt.fund}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">{t("তারিখ", "Date")}</dt>
                    <dd>{formatDate(verifyResult.receipt.created_at, locale)}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-600">
                  {verifyResult.message ||
                    t(
                      "এই নম্বরের কোনো রসিদ পাওয়া যায়নি।",
                      "No matching receipt found for this ID."
                    )}
                </p>
              )}
            </div>
          )}
        </section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Donation Form */}
          <form
            onSubmit={handleSubmit}
            className="no-print space-y-6 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
          >
            {/* Frequency & Fund */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-2 block text-xs font-bold text-slate-700">
                  {t("দানের ধরন", "Frequency")}
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setFrequency("one_time")}
                    className={`rounded-lg py-2 text-xs font-bold ${
                      frequency === "one_time" ? "bg-white text-emerald-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    {t("এককালীন দান", "One-Time")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency("monthly")}
                    className={`rounded-lg py-2 text-xs font-bold ${
                      frequency === "monthly" ? "bg-white text-emerald-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    {t("মাসিক অঙ্গীকার", "Monthly")}
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-700">
                  {t("ক্যাশ ফান্ড / প্রকল্প নির্বাচন করুন", "Select Cash Fund / Campaign")}
                </span>
                <select
                  value={fund}
                  onChange={(e) => setFund(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-950 outline-none focus:border-emerald-600"
                >
                  <option value="যাকাত ফান্ড">{t("১. যাকাত ফান্ড", "1. Zakat Fund")}</option>
                  <option value="সাধারণ ফান্ড">
                    {t("২. সাধারণ ফান্ড (সদকা ও জনকল্যাণ)", "2. General Fund (Sadaqah & Welfare)")}
                  </option>
                  {initialProject &&
                    !["যাকাত ফান্ড", "সাধারণ ফান্ড"].includes(initialProject) && (
                      <option value={initialProject}>{initialProject}</option>
                    )}
                </select>
              </label>
            </div>

            {/* Preset Amounts */}
            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                {t("দানের পরিমাণ (টাকা)", "Donation Amount (BDT)")}
              </span>
              <div className="mb-3 flex flex-wrap gap-2">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                      Number(amount) === preset
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-emerald-200 bg-emerald-50/60 text-emerald-900 hover:bg-emerald-100"
                    }`}
                  >
                    {formatBDT(preset, locale)}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base font-bold text-emerald-950 outline-none focus:border-emerald-600"
              />
            </div>

            {/* Distinct Payment Accounts Selector */}
            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                {t("পেমেন্ট একাউন্ট নির্বাচন করুন", "Choose Payment Account")}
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

            {/* Donor Information */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("দাতার নাম *", "Donor Name *")}
                </span>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder={t("আপনার পূর্ণ নাম", "Your full name")}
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
                  {t("ট্রানজেকশন আইডি / রেফারেন্স", "Transaction ID / Reference")}
                </span>
                <input
                  type="text"
                  value={txId}
                  onChange={(e) => setTxId(e.target.value)}
                  placeholder={t("টাকা পাঠানোর পর TxID লিখুন", "Enter TxID after sending")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {t("ঠিকানা (ঐচ্ছিক)", "Address (Optional)")}
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t("গ্রাম / শহর", "City / Village")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </label>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-4 text-sm font-bold text-white shadow-md transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              <HeartHandshake className="h-4 w-4" />
              <span>
                {submitting
                  ? t("রসিদ তৈরি হচ্ছে...", "Generating Receipt...")
                  : t("দান সম্পন্ন করুন ও রসিদ নিন", "Submit Donation & Generate Receipt")}
              </span>
            </button>
          </form>

          {/* Right Panel: Selected Payment Instructions + Receipt Output */}
          <div className="space-y-6 lg:col-span-5">
            {selectedAccount && (
              <div className="no-print rounded-3xl border border-emerald-950/10 bg-emerald-50/70 p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t("পেমেন্ট নির্দেশনা", "Payment Instructions")}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-emerald-950">
                  {pickText(locale, selectedAccount.label_bn, selectedAccount.label_en)}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {pickText(
                    locale,
                    selectedAccount.instruction_bn,
                    selectedAccount.instruction_en
                  )}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-white p-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {pickText(locale, selectedAccount.holder_bn, selectedAccount.holder_en)}
                    </p>
                    <p className="text-lg font-extrabold tracking-wide text-emerald-950">
                      {selectedAccount.account_number}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedAccount)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    {copiedId === selectedAccount.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{t("কপি হয়েছে", "Copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t("কপি", "Copy")}</span>
                      </>
                    )}
                  </button>
                </div>

                {selectedAccount.qr_image && (
                  <div className="mt-4 flex items-center gap-4 rounded-2xl bg-white p-3">
                    <img
                      src={selectedAccount.qr_image}
                      alt="Payment QR"
                      className="h-24 w-24 rounded-xl object-contain"
                    />
                    <p className="text-xs text-slate-600">
                      {t("QR কোড স্ক্যান করে পেমেন্ট করুন।", "Scan QR code to complete payment.")}
                    </p>
                  </div>
                )}

                {selectedAccount.gateway_url && (
                  <a
                    href={selectedAccount.gateway_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <span>{t("অনলাইন গেটওয়ে দিয়ে পেমেন্ট করুন", "Pay via Online Gateway")}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* Instant Digital Receipt */}
            {receipt && (
              <section className="rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <img src="/images/logo.png" alt="Logo" className="h-10 w-10 rounded-full" />
                    <div>
                      <h3 className="text-base font-bold text-emerald-950">
                        {t("খিদমাতুল উম্মাহ ফাউন্ডেশন", "Khidmatul Ummah Foundation")}
                      </h3>
                      <p className="text-xs font-semibold text-emerald-700">
                        {t("দানের ডিজিটাল রসিদ", "Official Donation Receipt")}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("রসিদ নম্বর:", "Receipt No:")}</dt>
                    <dd className="font-bold text-emerald-950">{receipt.receipt_no}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("দাতার নাম:", "Donor:")}</dt>
                    <dd className="font-semibold">{receipt.donor_name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("মোবাইল:", "Mobile:")}</dt>
                    <dd>{receipt.mobile}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("তহবিল:", "Fund:")}</dt>
                    <dd className="font-semibold">{receipt.fund}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t("পদ্ধতি:", "Method:")}</dt>
                    <dd className="text-right text-xs font-medium">{receipt.payment_method}</dd>
                  </div>
                  {receipt.transaction_id && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">TxID:</dt>
                      <dd className="font-mono text-xs">{receipt.transaction_id}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-2">
                    <dt className="font-bold text-emerald-950">{t("পরিমাণ:", "Amount:")}</dt>
                    <dd className="text-lg font-extrabold text-emerald-700">
                      {formatBDT(receipt.amount, locale)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                  {persisted
                    ? t(
                        "আপনার দান তথ্য ডাটাবেজে সংরক্ষিত হয়েছে। হিসাব বিভাগ যাচাই করার পর স্ট্যাটাস 'Verified' হবে।",
                        "Your donation is saved in our database and pending finance verification."
                      )
                    : t(
                        "রসিদ তৈরি হয়েছে (প্রিভিউ মোড: লাইভ ডাটাবেজ সংযুক্ত হলে রসিদ স্থায়ীভাবে সংরক্ষিত হবে)।",
                        "Receipt generated in preview mode (connect Supabase for permanent storage)."
                      )}
                </p>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>{t("রসিদ প্রিন্ট / PDF সংরক্ষণ", "Print / Save PDF Receipt")}</span>
                </button>
              </section>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

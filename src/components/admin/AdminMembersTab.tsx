"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Download,
  HandCoins,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import type { MemberPaymentRecord, MemberRecord } from "@/types/database";
import { adminCreate, adminDelete, adminUpdate, downloadCSV } from "@/lib/admin-api";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";
import {
  computeMemberLedger,
  formatMonthLabel,
  getCurrentYearMonth,
  listYearMonths,
} from "@/lib/membership";

export function AdminMembersTab({
  members,
  setMembers,
  payments,
  setPayments,
  notify,
}: {
  members: MemberRecord[];
  setMembers: React.Dispatch<React.SetStateAction<MemberRecord[]>>;
  payments: MemberPaymentRecord[];
  setPayments: React.Dispatch<React.SetStateAction<MemberPaymentRecord[]>>;
  notify: (text: string, type?: "ok" | "err") => void;
}) {
  const currentMonth = getCurrentYearMonth();
  const [subView, setSubView] = useState<"members" | "payments">("members");
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());
  const [search, setSearch] = useState("");
  const [dueFilter, setDueFilter] = useState<"ALL" | "DUE" | "CLEAR" | "PENDING">("ALL");
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  // Add/Edit Member Form
  const emptyMemberForm = {
    name: "",
    guardian_name: "",
    mobile: "",
    email: "",
    address: "",
    profession: "",
    monthly_fee: 200,
    joined_month: currentMonth,
    status: "Active" as "Pending" | "Active" | "Paused" | "Inactive",
    notes: "",
  };
  const [editMemberId, setEditMemberId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState(emptyMemberForm);

  // Record Hadiya Payment Form
  const emptyPayForm = {
    member_id: members[0]?.id || "",
    billing_month: currentMonth,
    amount: members[0]?.monthly_fee || 200,
    payment_method: "নগদ / ক্যাশ",
    transaction_id: "",
    status: "Verified" as "Pending" | "Verified" | "Cancelled",
    note: "",
  };
  const [payForm, setPayForm] = useState(emptyPayForm);

  const memberLedgers = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeMemberLedger>>();
    for (const m of members) {
      const mPayments = payments.filter((p) => p.member_id === m.id);
      map.set(
        m.id,
        computeMemberLedger(m.joined_month, m.monthly_fee, mPayments, currentMonth)
      );
    }
    return map;
  }, [members, payments, currentMonth]);

  const summary = useMemo(() => {
    const activeMembers = members.filter((m) => m.status === "Active");
    const totalCollected = payments
      .filter((p) => p.status === "Verified")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    let totalDue = 0;
    for (const m of activeMembers) {
      totalDue += memberLedgers.get(m.id)?.totalDue || 0;
    }
    const pendingPayments = payments.filter((p) => p.status === "Pending").length;
    return {
      totalMembers: members.length,
      activeCount: activeMembers.length,
      totalCollected,
      totalDue,
      pendingPayments,
    };
  }, [members, payments, memberLedgers]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const ledger = memberLedgers.get(m.id);
      if (dueFilter === "DUE" && (!ledger || ledger.dueMonths.length === 0)) return false;
      if (dueFilter === "CLEAR" && (!ledger || ledger.dueMonths.length > 0)) return false;
      if (dueFilter === "PENDING" && m.status !== "Pending") return false;
      if (!q) return true;
      return `${m.member_code} ${m.name} ${m.mobile} ${m.address}`
        .toLowerCase()
        .includes(q);
    });
  }, [members, memberLedgers, search, dueFilter]);

  const memberMap = useMemo(() => {
    const m = new Map<string, MemberRecord>();
    for (const item of members) m.set(item.id, item);
    return m;
  }, [members]);

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">মোট সদস্য / সক্রিয়</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-950">
            {formatNumber(summary.totalMembers, "bn")} / {formatNumber(summary.activeCount, "bn")}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-950/10 bg-emerald-50/70 p-4 shadow-xs">
          <p className="text-xs text-emerald-800">সাধারণ ফান্ডে মোট জমা (Verified)</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-900">
            {formatBDT(summary.totalCollected, "bn")}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-xs">
          <p className="text-xs text-amber-900">সক্রিয় সদস্যদের মোট বকেয়া (Due)</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-800">
            {formatBDT(summary.totalDue, "bn")}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 shadow-xs">
          <p className="text-xs text-sky-900">যাচাই বাকি হাদিয়া (Pending)</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-800">
            {formatNumber(summary.pendingPayments, "bn")}
          </p>
        </div>
      </div>

      {/* Sub-view Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-emerald-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setSubView("members")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              subView === "members" ? "bg-emerald-700 text-white" : "text-slate-700"
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            <span>সদস্য তালিকা ও মাসিক ডিউ</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView("payments")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
              subView === "payments" ? "bg-emerald-700 text-white" : "text-slate-700"
            }`}
          >
            <HandCoins className="h-3.5 w-3.5" />
            <span>হাদিয়া জমা ও রসিদ ({formatNumber(payments.length, "bn")})</span>
          </button>
        </div>

        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-emerald-950"
        >
          {[2025, 2026, 2027].map((yr) => (
            <option key={yr} value={yr}>
              হিসাব বছর: {yr}
            </option>
          ))}
        </select>
      </div>

      {subView === "members" ? (
        <div className="space-y-6">
          {/* Add / Edit Member Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                if (editMemberId) {
                  const updated = await adminUpdate<MemberRecord>(
                    "members",
                    editMemberId,
                    memberForm
                  );
                  setMembers((p) => p.map((x) => (x.id === editMemberId ? updated : x)));
                  notify("সদস্যের তথ্য আপডেট হয়েছে।");
                } else {
                  const created = await adminCreate<MemberRecord>("members", memberForm);
                  setMembers((p) => [created, ...p]);
                  notify(`নতুন সদস্য (${created.member_code}) যুক্ত হয়েছে।`);
                }
                setEditMemberId(null);
                setMemberForm(emptyMemberForm);
              } catch (err) {
                notify(String(err), "err");
              }
            }}
            className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-emerald-950">
                {editMemberId ? "সদস্যের তথ্য এডিট করুন" : "নতুন সদস্য যোগ করুন"}
              </h2>
              {editMemberId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditMemberId(null);
                    setMemberForm(emptyMemberForm);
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
                placeholder="সদস্যের নাম *"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="পিতা / অভিভাবকের নাম"
                value={memberForm.guardian_name}
                onChange={(e) => setMemberForm({ ...memberForm, guardian_name: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="মোবাইল নম্বর *"
                value={memberForm.mobile}
                onChange={(e) => setMemberForm({ ...memberForm, mobile: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                min={10}
                placeholder="মাসিক হাদিয়া (৳) *"
                value={memberForm.monthly_fee}
                onChange={(e) =>
                  setMemberForm({ ...memberForm, monthly_fee: Number(e.target.value) })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
              <input
                type="month"
                required
                value={memberForm.joined_month}
                onChange={(e) => setMemberForm({ ...memberForm, joined_month: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={memberForm.status}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    status: e.target.value as "Pending" | "Active" | "Paused" | "Inactive",
                  })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Active">সক্রিয় (Active)</option>
                <option value="Pending">অপেক্ষমাণ (Pending)</option>
                <option value="Paused">স্থগিত (Paused)</option>
                <option value="Inactive">নিষ্ক্রিয় (Inactive)</option>
              </select>
              <input
                placeholder="ঠিকানা"
                value={memberForm.address}
                onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="পেশা"
                value={memberForm.profession}
                onChange={(e) => setMemberForm({ ...memberForm, profession: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
            >
              {editMemberId ? "সদস্য আপডেট করুন" : "সদস্য সেভ করুন"}
            </button>
          </form>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম, কোড বা মোবাইল খুঁজুন..."
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs"
              />
              <select
                value={dueFilter}
                onChange={(e) =>
                  setDueFilter(e.target.value as "ALL" | "DUE" | "CLEAR" | "PENDING")
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">সকল সদস্য</option>
                <option value="DUE">যাদের বকেয়া (Due) আছে</option>
                <option value="CLEAR">সকল মাস পরিশোধিত</option>
                <option value="PENDING">অনুমোদনের অপেক্ষায় (Pending)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCSV(
                  "members-ledger.csv",
                  filteredMembers.map((m) => {
                    const l = memberLedgers.get(m.id);
                    return {
                      code: m.member_code,
                      name: m.name,
                      mobile: m.mobile,
                      monthly_fee: m.monthly_fee,
                      joined_month: m.joined_month,
                      status: m.status,
                      paid_months: l?.paidMonths.join("; ") || "",
                      due_months: l?.dueMonths.join("; ") || "",
                      total_paid: l?.totalPaid || 0,
                      total_due: l?.totalDue || 0,
                    };
                  })
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>বকেয়া ও সদস্য CSV</span>
            </button>
          </div>

          {/* Member Cards & 12-Month Matrix */}
          <div className="space-y-3">
            {filteredMembers.map((m) => {
              const ledger = memberLedgers.get(m.id);
              const isExpanded = expandedMemberId === m.id;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-900">
                          {m.member_code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            m.status === "Active"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {m.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          শুরু: {formatMonthLabel(m.joined_month, "bn")}
                        </span>
                      </div>
                      <p className="mt-1 text-base font-bold text-emerald-950">
                        {m.name} <span className="text-xs font-normal text-slate-500">({m.mobile})</span>
                      </p>
                      <div className="mt-1 flex flex-wrap gap-4 text-xs">
                        <span>
                          মাসিক হাদিয়া: <strong>{formatBDT(m.monthly_fee, "bn")}</strong>
                        </span>
                        <span className="text-emerald-700">
                          জমা: <strong>{formatBDT(ledger?.totalPaid || 0, "bn")}</strong> (
                          {formatNumber(ledger?.paidMonths.length || 0, "bn")} মাস)
                        </span>
                        <span className={ledger?.dueMonths.length ? "text-amber-700" : "text-slate-500"}>
                          বকেয়া: <strong>{formatBDT(ledger?.totalDue || 0, "bn")}</strong> (
                          {formatNumber(ledger?.dueMonths.length || 0, "bn")} মাস)
                        </span>
                      </div>
                      {ledger && ledger.dueMonths.length > 0 && (
                        <p className="mt-1 text-[11px] text-amber-800">
                          বকেয়া মাসসমূহ:{" "}
                          {ledger.dueMonths.map((ym) => formatMonthLabel(ym, "bn")).join(", ")}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {m.status === "Pending" && (
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await adminUpdate<MemberRecord>("members", m.id, {
                              status: "Active",
                            });
                            setMembers((p) => p.map((x) => (x.id === m.id ? updated : x)));
                            notify("সদস্য অনুমোদিত (Active) হয়েছে।");
                          }}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPayForm({
                            ...emptyPayForm,
                            member_id: m.id,
                            billing_month: ledger?.dueMonths[0] || currentMonth,
                            amount: m.monthly_fee,
                          });
                          setSubView("payments");
                        }}
                        className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900"
                      >
                        + হাদিয়া এন্ট্রি
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMemberId(isExpanded ? null : m.id)
                        }
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                      >
                        {isExpanded ? "লুকান" : `${yearFilter} চার্ট`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditMemberId(m.id);
                          setMemberForm({
                            name: m.name,
                            guardian_name: m.guardian_name,
                            mobile: m.mobile,
                            email: m.email,
                            address: m.address,
                            profession: m.profession,
                            monthly_fee: m.monthly_fee,
                            joined_month: m.joined_month,
                            status: m.status,
                            notes: m.notes,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>এডিট</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDelete("members", m.id);
                          setMembers((p) => p.filter((x) => x.id !== m.id));
                          setPayments((p) => p.filter((x) => x.member_id !== m.id));
                          notify("সদস্য ডিলিট হয়েছে।");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && ledger && (
                    <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-4 lg:grid-cols-6">
                      {listYearMonths(yearFilter).map((ym) => {
                        const payment = ledger.byMonth.get(ym);
                        const beforeJoin = ym < m.joined_month;
                        const isFuture = ym > currentMonth;
                        const isPaid = payment?.status === "Verified";
                        const isPending = payment?.status === "Pending";
                        const isDue = !beforeJoin && !isFuture && !isPaid && !isPending;
                        return (
                          <div
                            key={ym}
                            className={`rounded-xl border p-2.5 text-[11px] ${
                              isPaid
                                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                : isPending
                                  ? "border-sky-300 bg-sky-50 text-sky-900"
                                  : isDue
                                    ? "border-amber-300 bg-amber-50 text-amber-900"
                                    : "border-slate-100 bg-slate-50 text-slate-400"
                            }`}
                          >
                            <p className="font-bold">{formatMonthLabel(ym, "bn")}</p>
                            <p className="mt-0.5">
                              {isPaid
                                ? `জমা: ${formatBDT(payment!.amount, "bn")}`
                                : isPending
                                  ? "যাচাই বাকি"
                                  : isDue
                                    ? "বকেয়া (Due)"
                                    : "-"}
                            </p>
                            {isDue && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPayForm({
                                    ...emptyPayForm,
                                    member_id: m.id,
                                    billing_month: ym,
                                    amount: m.monthly_fee,
                                  });
                                  setSubView("payments");
                                }}
                                className="mt-1 w-full rounded bg-amber-600 py-0.5 font-bold text-white"
                              >
                                জমা নিন
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {!filteredMembers.length && (
              <p className="rounded-2xl border bg-white p-8 text-center text-xs text-slate-500">
                কোনো সদস্য পাওয়া যায়নি।
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Record Hadiya Payment Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const created = await adminCreate<MemberPaymentRecord>("member_payments", {
                  ...payForm,
                  fund: "সাধারণ ফান্ড",
                });
                setPayments((p) => [created, ...p]);
                notify(
                  `রসিদ ${created.receipt_no} তৈরি হয়ে সাধারণ ফান্ডে যুক্ত হয়েছে!`
                );
                setPayForm({ ...emptyPayForm, member_id: payForm.member_id });
              } catch (err) {
                notify(String(err), "err");
              }
            }}
            className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
          >
            <h2 className="text-lg font-bold text-emerald-950">
              সদস্যের মাসিক হাদিয়া জমা ও রসিদ তৈরি (জমা হবে: সাধারণ ফান্ড)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select
                required
                value={payForm.member_id}
                onChange={(e) => {
                  const selected = memberMap.get(e.target.value);
                  setPayForm({
                    ...payForm,
                    member_id: e.target.value,
                    amount: selected ? selected.monthly_fee : payForm.amount,
                  });
                }}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">সদস্য নির্বাচন করুন *</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.member_code} — {m.name} ({formatBDT(m.monthly_fee, "bn")}/মাস)
                  </option>
                ))}
              </select>

              <input
                type="month"
                required
                value={payForm.billing_month}
                onChange={(e) => setPayForm({ ...payForm, billing_month: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                required
                placeholder="পরিমাণ (৳) *"
                value={payForm.amount}
                onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
              <input
                placeholder="পেমেন্ট মাধ্যম (নগদ / বিকাশ / নগদ-অ্যাপ)"
                value={payForm.payment_method}
                onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="TxID / রসিদ নোট"
                value={payForm.transaction_id}
                onChange={(e) => setPayForm({ ...payForm, transaction_id: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={payForm.status}
                onChange={(e) =>
                  setPayForm({
                    ...payForm,
                    status: e.target.value as "Pending" | "Verified" | "Cancelled",
                  })
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Verified">Verified (সাধারণ ফান্ডে জমা)</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <button
              type="submit"
              className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
            >
              হাদিয়া জমা ও রসিদ তৈরি করুন
            </button>
          </form>

          {/* Payments Table */}
          <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-emerald-50 font-bold text-emerald-950">
                <tr>
                  <th className="px-4 py-3">রসিদ</th>
                  <th className="px-4 py-3">সদস্য</th>
                  <th className="px-4 py-3">মাস</th>
                  <th className="px-4 py-3">তহবিল</th>
                  <th className="px-4 py-3">পরিমাণ</th>
                  <th className="px-4 py-3">স্ট্যাটাস</th>
                  <th className="px-4 py-3">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => {
                  const m = memberMap.get(p.member_id);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono font-bold">{p.receipt_no}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{m?.name || "-"}</p>
                        <p className="text-slate-500">{m?.member_code || ""}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatMonthLabel(p.billing_month, "bn")}
                      </td>
                      <td className="px-4 py-3">{p.fund}</td>
                      <td className="px-4 py-3 font-bold text-emerald-800">
                        {formatBDT(p.amount, "bn")}
                      </td>
                      <td className="px-4 py-3 font-bold">{p.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {p.status === "Pending" && (
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = await adminUpdate<MemberPaymentRecord>(
                                  "member_payments",
                                  p.id,
                                  { status: "Verified" }
                                );
                                setPayments((prev) =>
                                  prev.map((x) => (x.id === p.id ? updated : x))
                                );
                                notify("হাদিয়া Verify হয়ে সাধারণ ফান্ডে যুক্ত হয়েছে।");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 font-bold text-white"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Verify</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700"
                          >
                            <Printer className="h-3 w-3" />
                            <span>প্রিন্ট</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminDelete("member_payments", p.id);
                              setPayments((prev) => prev.filter((x) => x.id !== p.id));
                              notify("পেমেন্ট ডিলিট হয়েছে।");
                            }}
                            className="rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-700"
                          >
                            ডিলিট
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!payments.length && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      এখনো কোনো মাসিক হাদিয়া রসিদ নেই।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

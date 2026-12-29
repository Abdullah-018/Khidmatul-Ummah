import type { Locale, MemberPaymentRecord } from "@/types/database";

const BN_MONTH_NAMES = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const EN_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function getCurrentYearMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function formatMonthLabel(ym: string, locale: Locale = "bn"): string {
  const match = /^(\d{4})-(\d{2})$/.exec(String(ym || "").trim());
  if (!match) return ym;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return ym;
  if (locale === "en") {
    return `${EN_MONTH_NAMES[monthIdx]} ${year}`;
  }
  const bnYear = year.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
  return `${BN_MONTH_NAMES[monthIdx]} ${bnYear}`;
}

export function listMonthsBetween(startYm: string, endYm: string): string[] {
  const s = /^(\d{4})-(\d{2})$/.exec(startYm);
  const e = /^(\d{4})-(\d{2})$/.exec(endYm);
  if (!s || !e) return [];
  let y = Number(s[1]);
  let m = Number(s[2]);
  const endY = Number(e[1]);
  const endM = Number(e[2]);
  const result: string[] = [];
  let guard = 0;
  while ((y < endY || (y === endY && m <= endM)) && guard < 120) {
    result.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return result;
}

export function listYearMonths(year: number): string[] {
  return Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
}

export interface MonthLedgerEntry {
  month: string;
  state: "paid" | "pending" | "due" | "not_joined";
  payment?: Pick<MemberPaymentRecord, "receipt_no" | "billing_month" | "amount" | "status" | "paid_at">;
}

export function computeMemberLedger(
  joinedMonth: string,
  monthlyFee: number,
  payments: Pick<MemberPaymentRecord, "receipt_no" | "billing_month" | "amount" | "status" | "paid_at">[],
  upToMonth: string = getCurrentYearMonth()
) {
  const activePayments = payments.filter((p) => p.status !== "Cancelled");
  const byMonth = new Map<string, (typeof activePayments)[number]>();
  for (const p of activePayments) {
    byMonth.set(p.billing_month, p);
  }

  const effectiveStart = joinedMonth <= upToMonth ? joinedMonth : upToMonth;
  const elapsedMonths = listMonthsBetween(effectiveStart, upToMonth);

  const paidMonths: string[] = [];
  const pendingMonths: string[] = [];
  const dueMonths: string[] = [];

  for (const ym of elapsedMonths) {
    const p = byMonth.get(ym);
    if (p?.status === "Verified") {
      paidMonths.push(ym);
    } else if (p?.status === "Pending") {
      pendingMonths.push(ym);
    } else {
      dueMonths.push(ym);
    }
  }

  const totalPaid = activePayments
    .filter((p) => p.status === "Verified")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const totalDue = dueMonths.length * Number(monthlyFee || 0);

  return {
    elapsedMonths,
    paidMonths,
    pendingMonths,
    dueMonths,
    totalPaid,
    totalDue,
    byMonth,
  };
}

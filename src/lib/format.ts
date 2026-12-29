import type { Locale } from "@/types/database";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const BN_MONTHS = [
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
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toBengaliDigits(input: string): string {
  return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function formatSouthAsianGrouping(num: number): string {
  const rounded = Math.round(Math.abs(num));
  const str = String(rounded);
  if (str.length <= 3) return (num < 0 ? "-" : "") + str;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return (num < 0 ? "-" : "") + `${rest},${lastThree}`;
}

export function formatBDT(amount: number, locale: Locale = "bn"): string {
  const formatted = formatSouthAsianGrouping(Number(amount || 0));
  return "৳" + (locale === "en" ? formatted : toBengaliDigits(formatted));
}

export function formatNumber(value: number, locale: Locale = "bn"): string {
  const formatted = formatSouthAsianGrouping(Number(value || 0));
  return locale === "en" ? formatted : toBengaliDigits(formatted);
}

export function formatDate(value: string | null | undefined, locale: Locale = "bn"): string {
  if (!value) return locale === "en" ? "Date TBD" : "তারিখ নির্ধারিত নয়";
  const raw = String(value);
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = Number(match[1]);
    const monthIdx = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (monthIdx >= 0 && monthIdx < 12) {
      if (locale === "en") {
        return `${EN_MONTHS[monthIdx]} ${day}, ${year}`;
      }
      return `${toBengaliDigits(String(day))} ${BN_MONTHS[monthIdx]}, ${toBengaliDigits(String(year))}`;
    }
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getUTCFullYear();
  const monthIdx = date.getUTCMonth();
  const day = date.getUTCDate();
  if (locale === "en") {
    return `${EN_MONTHS[monthIdx]} ${day}, ${year}`;
  }
  return `${toBengaliDigits(String(day))} ${BN_MONTHS[monthIdx]}, ${toBengaliDigits(String(year))}`;
}

export function calculateBeneficiaryPriority(item: {
  family_members: number;
  earning_members: number;
  monthly_income: number;
  previous_aid_count: number;
  has_debt: boolean;
  has_illness: boolean;
  has_disability: boolean;
  category: string;
  needs: string[];
  verification_status: string;
}): number {
  let score = 0;
  if (item.monthly_income <= 0) score += 25;
  else if (item.monthly_income <= 5000) score += 18;
  else if (item.monthly_income <= 10000) score += 10;

  if (item.family_members >= 7) score += 14;
  else if (item.family_members >= 5) score += 9;

  if (item.earning_members <= 0) score += 14;
  else if (item.earning_members === 1 && item.family_members >= 5) score += 8;

  if (item.has_debt) score += 8;
  if (item.has_illness) score += 14;
  if (item.has_disability) score += 14;

  if (item.category === "বিধবা পরিবার") score += 12;
  if (item.category === "এতিম পরিবার") score += 12;
  if (item.category === "বয়স্ক/অসহায়") score += 10;

  if (item.needs.includes("চিকিৎসা")) score += 10;
  if (item.needs.includes("খাদ্য")) score += 8;
  if (item.needs.includes("যাকাত")) score += 8;

  if (item.previous_aid_count <= 0) score += 8;
  else if (item.previous_aid_count >= 3) score -= 8;

  if (item.verification_status === "যাচাইকৃত") score += 6;
  if (item.verification_status === "স্থগিত") score -= 30;

  return Math.max(0, Math.min(score, 100));
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
      .replace(/^-+|-+$/g, "") || `project-${Date.now()}`
  );
}

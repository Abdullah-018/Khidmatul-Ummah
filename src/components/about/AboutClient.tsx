"use client";

import React, { useState } from "react";
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  Printer,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { PublicSiteData } from "@/types/database";
import { CONSTITUTION_CHAPTERS } from "@/lib/seed-data";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatNumber } from "@/lib/format";

export function AboutClient({ data }: { data: PublicSiteData }) {
  const { locale, t } = useLanguage();
  const [openChapter, setOpenChapter] = useState<string>("intro");
  const [showAllShura, setShowAllShura] = useState(false);

  const sortedShura = [...data.shura]
    .filter((m) => m.active !== false)
    .sort((a, b) => Number(a.display_order || 99) - Number(b.display_order || 99));

  const featuredList = sortedShura.filter((m) => m.is_featured);
  const primaryShura = (featuredList.length > 0 ? featuredList : sortedShura).slice(0, 4);
  const visibleShura = showAllShura ? sortedShura : primaryShura;

  const values = [
    t("কুরআন ও সুন্নাহ", "Quran & Sunnah"),
    t("শূরাভিত্তিক সিদ্ধান্ত", "Shura Consultation"),
    t("আমানতদারিতা", "Trusteeship (Amanah)"),
    t("পূর্ণ স্বচ্ছতা", "Full Transparency"),
    t("জবাবদিহিতা", "Accountability"),
    t("ইনসাফ ও ন্যায়বিচার", "Social Justice"),
    t("ঐক্য ও ভ্রাতৃত্ব", "Unity & Brotherhood"),
    t("ইখলাস", "Sincerity (Ikhlas)"),
  ];

  const visions = [
    t("দ্বীনি দাওয়াহ কেন্দ্র", "Islamic Dawah Center"),
    t("সামাজিক নেতৃত্ব গঠনের প্ল্যাটফর্ম", "Community Leadership Platform"),
    t("ইনসাফভিত্তিক সমাজ আন্দোলন", "Justice-Based Social Initiative"),
    t("পৃথক যাকাত ব্যবস্থাপনা কেন্দ্র", "Dedicated Zakat Management Hub"),
    t("শিক্ষা ও লাইব্রেরি উন্নয়ন", "Education & Library Development"),
    t("যুব নেতৃত্ব ও স্বেচ্ছাসেবক তৈরি", "Youth & Volunteer Empowerment"),
    t("গ্রামের সমন্বিত উন্নয়ন মডেল", "Integrated Village Welfare Model"),
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Intro Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white shadow-lg sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("আমাদের পরিচিতি ও আদর্শ", "About Khidmatul Ummah")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t(
            "শুধু অর্থ বিতরণ নয়, দায়িত্বশীল ও ইনসাফভিত্তিক সমাজ গঠন",
            "Beyond Relief: Building Self-Reliant & Just Communities"
          )}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
          {t(
            "খিদমাতুল উম্মাহ একটি অরাজনৈতিক, অলাভজনক, দ্বীনভিত্তিক সামাজিক ও সেবামূলক চ্যারিটি ফাউন্ডেশন। আমরা বিশ্বাস করি, স্থায়ী সমাজ পরিবর্তনের জন্য অর্থের পাশাপাশি ঈমান, নৈতিকতা, শিক্ষা, শূরা নেতৃত্ব ও সম্মিলিত উদ্যোগ প্রয়োজন।",
            "Khidmatul Ummah is a non-political, non-profit Islamic charity foundation. We believe lasting social change requires both material support and moral leadership, education, transparency, and collective community responsibility."
          )}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {values.map((v) => (
            <span
              key={v}
              className="rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-100"
            >
              {v}
            </span>
          ))}
        </div>
      </section>

      {/* Governance & Future Vision */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-emerald-950/10 bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {t("সাংগঠনিক বৈশিষ্ট্য", "Governance Model")}
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-emerald-950">
            {t("ব্যক্তিনির্ভর নয়, সিস্টেমনির্ভর পরিচালনা", "System-Driven Shura Governance")}
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
            <li>
              <strong className="text-emerald-950">
                {t("শূরাভিত্তিক সিদ্ধান্ত:", "Collective Shura Decisions:")}
              </strong>{" "}
              {t(
                "গুরুত্বপূর্ণ প্রতিটি বিষয়ে শূরা সদস্যদের সম্মিলিত মাশওয়ারা।",
                "Every major initiative and budget requires Shura consensus."
              )}
            </li>
            <li>
              <strong className="text-emerald-950">
                {t("জিম্মাদারভিত্তিক দায়িত্ব:", "Project Custodianship:")}
              </strong>{" "}
              {t(
                "প্রতিটি প্রকল্পে নির্দিষ্ট দায়িত্বশীল জিম্মাদার নিয়োগ ও তদারকি।",
                "Each campaign has a named custodian accountable for execution."
              )}
            </li>
            <li>
              <strong className="text-emerald-950">
                {t("নিয়মিত হিসাব উপস্থাপন:", "Open Donor Reporting:")}
              </strong>{" "}
              {t(
                "যাকাত ও সাধারণ ফান্ডের পৃথক হিসাব ও নিয়মিত আর্থিক প্রতিবেদন প্রকাশ।",
                "Separate Zakat and General ledgers with periodic audit reports."
              )}
            </li>
            <li>
              <strong className="text-emerald-950">
                {t("বার্ষিক নেতৃত্ব পুনর্গঠন:", "Annual Leadership Renewal:")}
              </strong>{" "}
              {t(
                "প্রতি বছর শূরা কমিটি, আমির ও সচিবদের মাধ্যমে জবাবদিহিমূলক নেতৃত্ব।",
                "Annual renewal of Shura council, Amir, and Secretaries."
              )}
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-emerald-950/10 bg-emerald-50/70 p-7">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <BookMarked className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {t("ভবিষ্যৎ ভিশন", "Long-Term Vision")}
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-emerald-950">
            {t("চ্যারিটি থেকে সমন্বিত সমাজ উন্নয়ন মডেল", "Integrated Community Development")}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {t(
              "ভবিষ্যতে খিদমাতুল উম্মাহ দাওয়াহ, শিক্ষা, যাকাত ব্যবস্থাপনা ও যুব নেতৃত্ব তৈরির একটি পূর্ণাঙ্গ প্রতিষ্ঠানে রূপান্তরিত হবে।",
              "Scaling from emergency relief into an enduring institution for education, Zakat empowerment, and youth leadership."
            )}
          </p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {visions.map((item, idx) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-950"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shura Council */}
      <section id="shura" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("নেতৃত্ব ও পরামর্শ পরিষদ", "Leadership & Shura Council")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {showAllShura
                ? t("পূর্ণাঙ্গ শূরা কমিটির সদস্যবৃন্দ", "Full Shura Council Members")
                : t("প্রধান দায়িত্বশীলবৃন্দ (শূরা পরিষদ)", "Primary Shura Council Leaders")}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {showAllShura
                ? t(
                    `পূর্ণাঙ্গ শূরা পরিষদের ${formatNumber(sortedShura.length, locale)} জন দায়িত্বশীলের তালিকা।`,
                    `Showing all ${sortedShura.length} active Shura Council members.`
                  )
                : t(
                    "এখানে প্রধান দায়িত্বশীলদের প্রোফাইল প্রদর্শিত হয়েছে; পূর্ণাঙ্গ শূরা কমিটি দেখতে নিচের বাটনে ক্লিক করুন।",
                    "Featuring primary leaders. Click the button to view the full Shura Council."
                  )}
            </p>
          </div>
          <Users className="hidden h-8 w-8 text-emerald-700 sm:block" />
        </div>

        <div
          className={`grid gap-6 sm:grid-cols-2 ${
            visibleShura.length === 4 ? "lg:grid-cols-2 xl:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {visibleShura.map((member) => {
            const name = pickText(locale, member.name_bn, member.name_en);
            const pos = pickText(locale, member.position_bn, member.position_en);
            const role = pickText(locale, member.role_bn, member.role_en);
            const bio = pickText(locale, member.bio_bn, member.bio_en);
            return (
              <article
                key={member.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    {member.photo_url ? (
                      <img
                        src={member.photo_url}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-bold text-emerald-800">
                        {name.slice(0, 2)}
                      </div>
                    )}
                    <div>
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {role}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-emerald-950">{name}</h3>
                      <p className="text-xs font-semibold text-emerald-700">{pos}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-emerald-950">
                      {t("দায়িত্ব:", "Responsibility:")}{" "}
                    </span>
                    <span>{bio}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-700">
                      {t("সেশন:", "Session:")} {member.session_label}
                    </span>
                    {member.phone && (
                      <a
                        href={`tel:${member.phone}`}
                        className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-emerald-800"
                      >
                        <Phone className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{member.phone}</span>
                      </a>
                    )}
                  </div>

                  {member.facebook_url && (
                    <a
                      href={member.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 font-bold text-blue-700 hover:bg-blue-100"
                    >
                      <span>{t("ফেসবুক প্রোফাইল", "Facebook Profile")}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {sortedShura.length > primaryShura.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setShowAllShura((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-700 bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow-xs transition-colors hover:bg-emerald-50"
            >
              <Users className="h-4 w-4 text-emerald-700" />
              <span>
                {showAllShura
                  ? t("সংক্ষিপ্ত তালিকা দেখুন (প্রধান দায়িত্বশীল)", "Show Primary Leaders Only")
                  : t(
                      `সকল শূরা সদস্যের প্রোফাইল দেখুন (মোট ${formatNumber(sortedShura.length, locale)} জন)`,
                      `View Full Shura Council (${sortedShura.length} Members)`
                    )}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Constitution & Policy */}
      <section id="constitution" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("সাংগঠনিক সংবিধান", "Governing Charter")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t("খিদমাতুল উম্মাহ নীতিমালা ও পরিচালনা বিধি (ধারা ১–১৮)", "Foundation Constitution & Bylaws (Articles 1–18)")}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
          >
            <Printer className="h-4 w-4" />
            <span>{t("নীতিমালা প্রিন্ট / PDF", "Print / Save PDF")}</span>
          </button>
        </div>

        <div className="space-y-3">
          {CONSTITUTION_CHAPTERS.map((chapter) => {
            const isOpen = openChapter === chapter.id;
            return (
              <div
                key={chapter.id}
                className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenChapter(isOpen ? "" : chapter.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-bold text-emerald-950 hover:bg-emerald-50/50"
                >
                  <span>{locale === "en" ? chapter.chapter_en : chapter.chapter_bn}</span>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-emerald-700" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-emerald-700" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-6 border-t border-emerald-950/10 bg-emerald-50/20 px-6 py-5">
                    {chapter.articles.map((article) => (
                      <div key={article.title_en} className="space-y-2">
                        <h3 className="text-base font-bold text-emerald-900">
                          {locale === "en" ? article.title_en : article.title_bn}
                        </h3>
                        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                          {(locale === "en" ? article.points_en : article.points_bn).map(
                            (pt, idx) => (
                              <li key={idx}>{pt}</li>
                            )
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

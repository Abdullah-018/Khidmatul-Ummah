"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  FileText,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { PublicSiteData } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatNumber } from "@/lib/format";
import { ProjectCard } from "@/components/campaigns/ProjectCard";
import { NewsCard } from "@/components/news/NewsCard";

export function HomeClient({ data }: { data: PublicSiteData }) {
  const { locale, t } = useLanguage();
  const [reminderIdx, setReminderIdx] = useState(0);

  const activeReminders = data.reminders.filter((r) => r.active);
  useEffect(() => {
    if (activeReminders.length <= 1) return;
    const timer = setInterval(() => {
      setReminderIdx((prev) => (prev + 1) % activeReminders.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [activeReminders.length]);

  const completedProjects = data.projects.filter(
    (p) => p.type === "completed" && p.status === "published"
  );
  const upcomingProjects = data.projects.filter(
    (p) => p.type === "upcoming" && p.status === "published"
  );

  const totalWelfareSpend = completedProjects.reduce(
    (sum, p) => sum + Number(p.expense || 0),
    0
  );
  const projectBeneficiariesSum = completedProjects.reduce(
    (sum, p) => sum + Number(p.beneficiaries_count || 0),
    0
  );
  const customFamiliesCount = Number(data.settings.beneficiary_families_count?.bn || 0);
  const familiesHelped =
    data.liveBeneficiaryCount && data.liveBeneficiaryCount > 0
      ? data.liveBeneficiaryCount
      : projectBeneficiariesSum > 0
        ? projectBeneficiariesSum
        : customFamiliesCount;

  const currentReminder = activeReminders[reminderIdx % Math.max(activeReminders.length, 1)];

  const pillars = [
    {
      num: "০১",
      numEn: "01",
      title: t("মানবিক সেবা", "Humanitarian Relief"),
      desc: t(
        "রমজান ফুড প্যাক, ইফতার, জরুরি চিকিৎসা ও দুর্যোগকালীন খাদ্য সহায়তা।",
        "Ramadan food packs, daily Iftar, medical crowdfunding, and rapid disaster relief."
      ),
    },
    {
      num: "০২",
      numEn: "02",
      title: t("ইসলামি শিক্ষা", "Islamic Education"),
      desc: t(
        "ইসলামি লাইব্রেরি, মক্তব ছাত্রছাত্রী পুরস্কার ও দ্বীনি সচেতনতা মাহফিল।",
        "Community Islamic library, Maktab merit awards, and moral awakening seminars."
      ),
    },
    {
      num: "০৩",
      numEn: "03",
      title: t("সমাজ উন্নয়ন", "Community Infrastructure"),
      desc: t(
        "স্ট্রিট লাইট, মসজিদ পুনর্নির্মাণ, কবরস্থান আলোকায়ন ও বৃক্ষরোপণ কর্মসূচি।",
        "Solar street lighting, mosque construction support, graveyard lighting, and green drives."
      ),
    },
    {
      num: "০৪",
      numEn: "04",
      title: t("স্বচ্ছ পরিচালনা", "Shura Governance"),
      desc: t(
        "শূরাভিত্তিক সিদ্ধান্ত, প্রতিটি প্রকল্পে জিম্মাদার ও পূর্ণাঙ্গ আর্থিক প্রতিবেদন।",
        "Collective Shura decision-making, dedicated project custodians, and audited reporting."
      ),
    },
  ];

  return (
    <main>
      {/* Hero Section */}
      <section className="islamic-pattern relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-800/50 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>
                {pickText(
                  locale,
                  data.settings.hero_eyebrow?.bn,
                  data.settings.hero_eyebrow?.en
                )}
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {pickText(
                locale,
                data.settings.hero_title?.bn,
                data.settings.hero_title?.en
              )}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              {pickText(
                locale,
                data.settings.hero_copy?.bn,
                data.settings.hero_copy?.en
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 rounded-full bg-[#4ec424] px-7 py-3.5 text-sm font-bold text-emerald-950 shadow-lg transition-all hover:bg-[#5cd630] hover:shadow-xl"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>{t("সহায়তা করুন", "Donate Now")}</span>
              </Link>
              <Link
                href="/campaigns"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <span>{t("প্রকল্প দেখুন", "Explore Campaigns")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 pt-3 text-xs font-medium text-emerald-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ec424]" />
                {t("১০০% আমানত নীতি", "100% Amanah Policy")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ec424]" />
                {t("শূরাভিত্তিক পরিচালনা", "Shura Governed")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ec424]" />
                {t("পৃথক যাকাত হিসাব", "Segregated Zakat Fund")}
              </span>
            </div>
          </div>

          {/* Executive Live Impact Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    {t("সেবার অগ্রগতি", "Verified Impact")}
                  </p>
                  <h2 className="text-lg font-bold text-white">
                    {t("এক নজরে আমাদের কার্যক্রম", "Foundation Impact Snapshot")}
                  </h2>
                </div>
                <ShieldCheck className="h-8 w-8 text-[#4ec424]" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-2xl bg-emerald-950/70 p-3.5 sm:p-4">
                  <p className="text-xs text-emerald-200">
                    {t("মোট জনকল্যাণ ব্যয়", "Welfare Disbursed")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white sm:text-3xl">
                    {formatBDT(totalWelfareSpend, locale)}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-950/70 p-3.5 sm:p-4">
                  <p className="text-xs text-emerald-200">
                    {t("সম্পন্ন প্রকল্প", "Projects Completed")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white sm:text-3xl">
                    {formatNumber(completedProjects.length, locale)}+
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-950/70 p-3.5 sm:p-4">
                  <p className="text-xs text-emerald-200">
                    {t("উপকারভোগী/পরিবার", "People Reached")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#4ec424] sm:text-3xl">
                    {formatNumber(familiesHelped, locale)}+
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-950/70 p-3.5 sm:p-4">
                  <p className="text-xs text-emerald-200">
                    {t("সক্রিয় ক্যাশ ফান্ড", "Cash Funds")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white sm:text-3xl">
                    {formatNumber(2, locale)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-400/20 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-100">
                <span>
                  {t(
                    "প্রতিটি প্রকল্পের হিসাব উন্মুক্ত প্রতিবেদনে সংরক্ষিত",
                    "Every project ledger is published openly"
                  )}
                </span>
                <Link
                  href="/transparency"
                  className="shrink-0 font-bold text-[#4ec424] hover:underline"
                >
                  {t("রিপোর্ট দেখুন →", "View Audits →")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quran & Hadith Reminder Strip */}
      {currentReminder && (
        <section className="border-b border-emerald-950/10 bg-emerald-50/80">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 shrink-0 rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                {pickText(locale, currentReminder.type_bn, currentReminder.type_en)} •{" "}
                {pickText(locale, currentReminder.category_bn, currentReminder.category_en)}
              </span>
              <div>
                <p className="text-sm font-medium leading-relaxed text-emerald-950 sm:text-base">
                  “{pickText(locale, currentReminder.text_bn, currentReminder.text_en)}”
                </p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                  — {pickText(locale, currentReminder.reference_bn, currentReminder.reference_en)}
                </p>
              </div>
            </div>
            {activeReminders.length > 1 && (
              <button
                type="button"
                onClick={() => setReminderIdx((prev) => (prev + 1) % activeReminders.length)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t("পরবর্তী স্মরণিকা", "Next Reminder")}</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Two Dedicated Cash Funds Section */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("স্বচ্ছ তহবিল কাঠামো (ধারা ১৪–১৫)", "Transparent Fund Structure (Art. 14–15)")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t("আমাদের ২টি মূল ক্যাশ ফান্ড", "Our Two Official Cash Funds")}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              {t(
                "শরিয়াহ ও আর্থিক স্বচ্ছতার স্বার্থে খিদমাতুল উম্মাহ-এর সকল অনুদান সম্পূর্ণ পৃথক ২টি ফান্ডের মাধ্যমে পরিচালিত হয়।",
                "For strict Sharia compliance and financial clarity, all donations are managed under two segregated cash funds."
              )}
            </p>
          </div>
          <Link
            href="/transparency"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-900"
          >
            <span>{t("হিসাব ও প্রতিবেদন দেখুন", "View Fund Ledgers")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Fund 1: Zakat Fund */}
          <article className="islamic-pattern flex flex-col justify-between rounded-3xl p-7 text-white shadow-md sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex rounded-full bg-[#4ec424]/20 px-3.5 py-1 text-xs font-bold text-[#8ef066]">
                  {t("ফান্ড ০১ • পৃথক শরিয়াহ হিসাব", "Fund 01 • Segregated Sharia Account")}
                </span>
                <ShieldCheck className="h-6 w-6 text-[#4ec424]" />
              </div>
              <h3 className="mt-4 text-2xl font-bold">
                {t("১. যাকাত ফান্ড", "1. Zakat Fund")}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/90">
                {pickText(
                  locale,
                  data.settings.zakat_fund_desc?.bn,
                  data.settings.zakat_fund_desc?.en
                )}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/donate?fund=zakat"
                className="inline-flex items-center gap-2 rounded-full bg-[#4ec424] px-5 py-2.5 text-xs font-bold text-emerald-950 hover:bg-[#5cd630]"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>{t("যাকাত ফান্ডে দান করুন", "Donate to Zakat Fund")}</span>
              </Link>
              <Link
                href="/tools#zakat"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <Calculator className="h-4 w-4" />
                <span>{t("যাকাত হিসাব করুন", "Zakat Calculator")}</span>
              </Link>
            </div>
          </article>

          {/* Fund 2: General Fund */}
          <article className="flex flex-col justify-between rounded-3xl border border-emerald-950/15 bg-white p-7 shadow-xs sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-900">
                  {t("ফান্ড ০২ • সদকা ও জনকল্যাণ", "Fund 02 • Sadaqah & General Welfare")}
                </span>
                <HeartHandshake className="h-6 w-6 text-emerald-700" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-emerald-950">
                {t("২. সাধারণ ফান্ড", "2. General Fund")}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {pickText(
                  locale,
                  data.settings.general_fund_desc?.bn,
                  data.settings.general_fund_desc?.en
                )}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/donate?fund=general"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>{t("সাধারণ ফান্ডে দান করুন", "Donate to General Fund")}</span>
              </Link>
              <Link
                href="/campaigns"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                <span>{t("প্রকল্পসমূহ দেখুন", "Explore Projects")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Active & Upcoming Campaigns */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("চলমান তহবিল সংগ্রহ", "Active Appeals")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t("চলমান ও পরবর্তী জনকল্যাণমূলক প্রকল্প", "Ongoing & Upcoming Campaigns")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {t(
                "আপনার যাকাত ও সাধারণ অনুদানের মাধ্যমে চলমান প্রকল্পগুলো বাস্তবায়নে সরাসরি অংশীদার হোন।",
                "Partner directly in community transformation through our Zakat and General welfare campaigns."
              )}
            </p>
          </div>
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-900"
          >
            <span>{t("সকল প্রকল্প দেখুন", "View All Projects")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {upcomingProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Four Core Pillars */}
      <section className="border-y border-emerald-950/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("আমাদের কর্মপরিধি", "Our Core Pillars")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t(
                "ব্যক্তিনির্ভর নয়, সিস্টেমনির্ভর কল্যাণমূলক পরিচালনা",
                "System-Driven Governance, Not Personality-Dependent"
              )}
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => (
              <div
                key={pillar.numEn}
                className="rounded-2xl border border-emerald-950/10 bg-emerald-50/40 p-6 transition-colors hover:bg-emerald-50"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-extrabold text-white">
                  {locale === "en" ? pillar.numEn : pillar.num}
                </span>
                <h3 className="mt-4 text-lg font-bold text-emerald-950">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Completed Projects */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t("বাস্তবায়িত কার্যক্রম", "Proven Track Record")}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t("সম্প্রতি সম্পন্ন জনকল্যাণমূলক প্রকল্প", "Recently Completed Projects")}
            </h2>
          </div>
          <Link
            href="/campaigns?tab=completed"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-900"
          >
            <span>
              {t(
                `সবগুলো (${formatNumber(completedProjects.length, locale)}টি) দেখুন`,
                `View All ${completedProjects.length} Completed`
              )}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {completedProjects.slice(0, 3).map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Latest News & Field Updates */}
      {data.news?.length > 0 && (
        <section className="border-t border-emerald-950/10 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {t("সংবাদ ও কার্যক্রম আপডেট", "Newsroom & Media")}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
                  {t("সর্বশেষ সংবাদ ও প্রকল্প ঘোষণা", "Latest News & Project Announcements")}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  {t(
                    "নতুন প্রকল্প শুরুর ঘোষণা, মাঠ পর্যায়ের আপডেট এবং প্রকল্প সমাপ্তির প্রতিবেদন সরাসরি সংবাদ আকারে পড়ুন।",
                    "Read official project launch announcements, field updates, and completion reports."
                  )}
                </p>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-900"
              >
                <span>{t("সকল সংবাদ দেখুন", "View All News")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.news.slice(0, 3).map((post) => (
                <NewsCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Tools & Transparency Gateway */}
      <section className="border-t border-emerald-950/10 bg-emerald-50/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">
              {t("ইসলামিক টুলস ও স্বচ্ছতা কেন্দ্র", "Islamic Tools & Transparency Hub")}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t(
                "যাকাত হিসাব, হিজরি ক্যালেন্ডার, ডিজিটাল লাইব্রেরি এবং আর্থিক প্রতিবেদন এক জায়গায়",
                "Calculate Zakat, check Hijri dates, browse our library, or inspect audited reports."
              )}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/tools#zakat"
              className="group rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
            >
              <Calculator className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 font-bold text-emerald-950 group-hover:text-emerald-700">
                {t("যাকাত ক্যালকুলেটর", "Zakat Calculator")}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {t("নিসাব ও ২.৫% হারে সঠিক যাকাত নির্ণয় করুন", "Calculate exact 2.5% Zakat against Nisab")}
              </p>
            </Link>

            <Link
              href="/tools#calendar"
              className="group rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
            >
              <Calendar className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 font-bold text-emerald-950 group-hover:text-emerald-700">
                {t("ইসলামিক ক্যালেন্ডার", "Islamic Calendar")}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {t("হিজরি-ইংরেজি ক্যালেন্ডার ও তারিখ রূপান্তর", "Hijri-Gregorian calendar & date converter")}
              </p>
            </Link>

            <Link
              href="/tools#library"
              className="group rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
            >
              <BookOpen className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 font-bold text-emerald-950 group-hover:text-emerald-700">
                {t("ইসলামি লাইব্রেরি", "Islamic Library")}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {t("হাদিস, সীরাত ও জ্ঞানভিত্তিক বইয়ের সংগ্রহ", "Browse Hadith, Sirah & Islamic books")}
              </p>
            </Link>

            <Link
              href="/transparency"
              className="group rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition-all hover:border-emerald-600 hover:shadow-md"
            >
              <FileText className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 font-bold text-emerald-950 group-hover:text-emerald-700">
                {t("আর্থিক প্রতিবেদন ও রসিদ", "Audit Reports & Receipts")}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {t("বার্ষিক হিসাব ও দানের রসিদ যাচাই করুন", "View financial reports & verify donations")}
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Volunteer & Donation CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="islamic-pattern flex flex-col items-start justify-between gap-8 rounded-3xl bg-gradient-to-r from-emerald-900 to-emerald-950 p-8 text-white shadow-xl sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl font-bold sm:text-3xl">
              {t(
                "একটি পরিবার, একটি মসজিদ, একটি গ্রামকে বদলে দিতে যুক্ত হোন",
                "Join Hands to Transform Families, Mosques, and Communities"
              )}
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              {t(
                "আর্থিক সহায়তা অথবা স্বেচ্ছাসেবক হিসেবে মাঠ পর্যায়ে অংশগ্রহণের মাধ্যমে ইনসাফভিত্তিক সমাজ বিনির্মাণে অংশ নিন।",
                "Contribute financially or volunteer on the ground to uphold human dignity and social justice."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-[#4ec424] px-6 py-3 text-sm font-bold text-emerald-950 hover:bg-[#5cd630]"
            >
              <HeartHandshake className="h-4 w-4" />
              <span>{t("এখনই দান করুন", "Donate Now")}</span>
            </Link>
            <Link
              href="/members"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
            >
              <Users className="h-4 w-4" />
              <span>{t("সদস্য ফর্ম (মাসিক হাদিয়া)", "Become a Monthly Member")}</span>
            </Link>
            <Link
              href="/contact#volunteer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
            >
              <Users className="h-4 w-4" />
              <span>{t("স্বেচ্ছাসেবক হোন", "Volunteer")}</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

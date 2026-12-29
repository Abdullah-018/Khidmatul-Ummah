"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Search } from "lucide-react";
import type { NewsPost } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { NewsCard } from "@/components/news/NewsCard";

export function NewsListClient({ news }: { news: NewsPost[] }) {
  const { locale, t } = useLanguage();
  const [category, setCategory] = useState<"all" | "launch" | "completion" | "story">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((item) => {
      if (category === "story") {
        if (item.category !== "story" && item.category !== "announcement") return false;
      } else if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = `${pickText(locale, item.title_bn, item.title_en)} ${pickText(
        locale,
        item.summary_bn,
        item.summary_en
      )}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [news, category, query, locale]);

  const lead = news.find((n) => n.featured) || news[0];

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="islamic-pattern rounded-3xl p-8 text-white shadow-lg sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("মিডিয়া ও প্রচার কেন্দ্র", "Newsroom & Field Updates")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("সংবাদ, প্রকল্প ঘোষণা ও সমাপ্তি প্রতিবেদন", "News, Project Launches & Completion Reports")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
          {t(
            "আমাদের ফেসবুক পেজের প্রতিটি নতুন প্রকল্পের ঘোষণা এবং প্রকল্প সমাপ্তির পূর্ণাঙ্গ বিবরণ এখানে সংবাদ আকারে প্রকাশিত হয়।",
            "Every project launch announcement and completion update shared across our community channels is archived here as verifiable news."
          )}
        </p>
      </div>

      {lead && !query && category === "all" && (
        <article className="grid overflow-hidden rounded-3xl border border-emerald-950/10 bg-white shadow-sm lg:grid-cols-12">
          <div className="islamic-pattern flex min-h-56 flex-col justify-between p-7 text-white lg:col-span-5">
            {lead.cover_image ? (
              <img
                src={lead.cover_image}
                alt={pickText(locale, lead.title_bn, lead.title_en)}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <>
                <span className="inline-flex w-fit rounded-full bg-[#4ec424] px-3 py-1 text-xs font-bold text-emerald-950">
                  {t("প্রধান সংবাদ", "Featured Update")}
                </span>
                <p className="text-xl font-bold leading-snug text-white">
                  {pickText(locale, lead.title_bn, lead.title_en)}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col justify-between p-7 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                <span>{formatDate(lead.published_at, locale)}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-emerald-950">
                <Link href={`/news/${lead.slug}`} className="hover:text-emerald-700">
                  {pickText(locale, lead.title_bn, lead.title_en)}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {pickText(locale, lead.summary_bn, lead.summary_en)}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href={`/news/${lead.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <span>{t("সম্পূর্ণ সংবাদ পড়ুন", "Read Full Story")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </article>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-emerald-200 bg-white p-1.5 shadow-xs">
          {[
            { id: "all", label: t("সব সংবাদ", "All News") },
            { id: "launch", label: t("নতুন প্রকল্প ঘোষণা", "Project Launches") },
            { id: "completion", label: t("সমাপ্তি প্রতিবেদন", "Completion Reports") },
            { id: "story", label: t("মাঠ পর্যায়ের আপডেট", "Stories & Notices") },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setCategory(item.id as "all" | "launch" | "completion" | "story")
              }
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                category === item.id
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:text-emerald-950"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("সংবাদ খুঁজুন...", "Search news...")}
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 sm:w-64"
          />
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <NewsCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          {t("কোনো সংবাদ পাওয়া যায়নি।", "No matching news articles found.")}
        </div>
      )}
    </main>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { ProjectItem } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { ProjectCard } from "@/components/campaigns/ProjectCard";

export function CampaignsClient({
  projects,
  initialTab = "all",
}: {
  projects: ProjectItem[];
  initialTab?: string;
}) {
  const { locale, t } = useLanguage();
  const [tab, setTab] = useState<"all" | "upcoming" | "completed">(
    initialTab === "completed"
      ? "completed"
      : initialTab === "upcoming"
        ? "upcoming"
        : "all"
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (tab !== "all" && p.type !== tab) return false;
      if (!q) return true;
      const haystack = `${pickText(locale, p.title_bn, p.title_en)} ${pickText(
        locale,
        p.short_bn,
        p.short_en
      )} ${pickText(locale, p.location_bn, p.location_en)}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, tab, query, locale]);

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("আমাদের প্রকল্পসমূহ", "Campaigns & Projects")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("চলমান ও সম্পন্ন জনকল্যাণমূলক প্রকল্প", "Active Appeals & Completed Archive")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
          {t(
            "প্রতিটি প্রকল্প নির্দিষ্ট জিম্মাদারের তত্ত্বাবধানে পরিচালিত হয় এবং দাতাদের জন্য উন্মুক্ত হিসাব সংরক্ষিত থাকে।",
            "Every project is led by an assigned custodian with transparent budget tracking and impact verification."
          )}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-full border border-emerald-200 bg-white p-1 shadow-xs">
          {[
            { id: "all", label: t("সকল প্রকল্প", "All") },
            { id: "upcoming", label: t("চলমান / পরবর্তী", "Active & Upcoming") },
            { id: "completed", label: t("সম্পন্ন প্রকল্প", "Completed") },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as "all" | "upcoming" | "completed")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                tab === item.id
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:text-emerald-900"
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
            placeholder={t("প্রকল্প বা এলাকা খুঁজুন...", "Search project or location...")}
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 sm:w-72"
          />
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          {t("কোনো প্রকল্প খুঁজে পাওয়া যায়নি।", "No matching projects found.")}
        </div>
      )}
    </main>
  );
}

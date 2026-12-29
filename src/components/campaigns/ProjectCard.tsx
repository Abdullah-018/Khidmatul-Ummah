"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MapPin, ShieldCheck, ArrowRight, HeartHandshake } from "lucide-react";
import type { ProjectItem } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatDate } from "@/lib/format";

export function ProjectCard({ project }: { project: ProjectItem }) {
  const { locale, t } = useLanguage();
  const isCompleted = project.type === "completed";
  const title = pickText(locale, project.title_bn, project.title_en);
  const shortText = pickText(locale, project.short_bn, project.short_en);
  const location = pickText(locale, project.location_bn, project.location_en);
  const custodian = pickText(locale, project.jimmadar_bn, project.jimmadar_en);

  const progress =
    !isCompleted && project.target > 0
      ? Math.min(100, Math.round((project.raised / project.target) * 100))
      : 100;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-600/30 hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950">
        {project.featured_image ? (
          <img
            src={project.featured_image}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="islamic-pattern flex h-full flex-col justify-between p-5 text-white">
            <span className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              {isCompleted
                ? t("সম্পন্ন প্রকল্প", "Completed")
                : t("চলমান তহবিল", "Active Campaign")}
            </span>
            <p className="line-clamp-2 text-lg font-bold leading-snug text-emerald-50">
              {title}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
            {formatDate(project.date, locale)}
          </span>
          {location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              {location}
            </span>
          )}
        </div>

        <h3 className="mb-2 text-lg font-bold text-emerald-950 group-hover:text-emerald-700">
          <Link href={`/campaigns/${project.slug}`}>{title}</Link>
        </h3>
        <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {shortText}
        </p>

        {!isCompleted && project.target > 0 ? (
          <div className="mb-4 space-y-1.5 rounded-xl bg-emerald-50/70 p-3">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-emerald-900">
                {t("সংগৃহীত:", "Raised:")} {formatBDT(project.raised, locale)}
              </span>
              <span className="text-slate-600">
                {t("লক্ষ্য:", "Goal:")} {formatBDT(project.target, locale)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
            <span className="font-medium text-slate-600">
              {t("মোট ব্যয়", "Total Spent")}
            </span>
            <span className="text-sm font-bold text-emerald-800">
              {formatBDT(project.expense, locale)}
            </span>
          </div>
        )}

        {custodian && (
          <p className="mb-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {t("জিম্মাদার:", "Custodian:")} {custodian}
            </span>
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Link
            href={`/campaigns/${project.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-50"
          >
            <span>{t("বিস্তারিত", "Details")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {!isCompleted && (
            <Link
              href={`/donate?project=${encodeURIComponent(project.title_bn)}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>{t("দান করুন", "Donate")}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

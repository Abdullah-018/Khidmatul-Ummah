"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, HeartHandshake, MapPin, ShieldCheck, Users, Video } from "lucide-react";
import type { ProjectItem } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatDate, formatNumber } from "@/lib/format";

export function ProjectDetailClient({ project }: { project: ProjectItem }) {
  const { locale, t } = useLanguage();
  const isCompleted = project.type === "completed";
  const title = pickText(locale, project.title_bn, project.title_en);
  const shortText = pickText(locale, project.short_bn, project.short_en);
  const details = pickText(locale, project.details_bn, project.details_en);
  const location = pickText(locale, project.location_bn, project.location_en);
  const custodian = pickText(locale, project.jimmadar_bn, project.jimmadar_en);
  const progress =
    !isCompleted && project.target > 0
      ? Math.min(100, Math.round((project.raised / project.target) * 100))
      : 100;

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/campaigns"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-950"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t("সকল প্রকল্পে ফিরে যান", "Back to All Campaigns")}</span>
      </Link>

      <article className="overflow-hidden rounded-3xl border border-emerald-950/10 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:p-10">
          {project.featured_image && (
            <img
              src={project.featured_image}
              alt={title}
              className="mb-6 h-64 w-full rounded-2xl object-cover"
            />
          )}
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            {isCompleted ? t("সম্পন্ন প্রকল্প", "Completed Project") : t("চলমান প্রকল্প", "Active Campaign")}
          </span>
          <h1 className="mt-3 text-2xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100 sm:text-base">{shortText}</p>
        </div>

        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="text-lg font-bold text-emerald-950">
                {t("প্রকল্পের বিস্তারিত বিবরণ", "Project Details & Scope")}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {details || shortText}
              </p>
            </div>

            <div className="grid gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-emerald-700" />
                <div>
                  <p className="text-xs text-slate-500">{t("তারিখ", "Date")}</p>
                  <p className="text-sm font-bold text-emerald-950">
                    {formatDate(project.date, locale)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-emerald-700" />
                <div>
                  <p className="text-xs text-slate-500">{t("লোকেশন", "Location")}</p>
                  <p className="text-sm font-bold text-emerald-950">{location}</p>
                </div>
              </div>
              {custodian && (
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">{t("প্রকল্প জিম্মাদার", "Custodian")}</p>
                    <p className="text-sm font-bold text-emerald-950">{custodian}</p>
                  </div>
                </div>
              )}
              {project.beneficiaries_count > 0 && (
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">{t("উপকারভোগী", "Beneficiaries")}</p>
                    <p className="text-sm font-bold text-emerald-950">
                      {formatNumber(project.beneficiaries_count, locale)}+
                    </p>
                  </div>
                </div>
              )}
            </div>

            {project.video_url && (
              <a
                href={project.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
              >
                <Video className="h-4 w-4 text-emerald-700" />
                <span>{t("প্রকল্পের ভিডিও দেখুন", "Watch Project Video")}</span>
              </a>
            )}
          </div>

          <aside className="rounded-2xl border border-emerald-950/10 bg-slate-50 p-6 lg:col-span-5">
            <h3 className="text-base font-bold text-emerald-950">
              {isCompleted
                ? t("আর্থিক বিবরণ", "Financial Summary")
                : t("তহবিল সংগ্রহের অগ্রগতি", "Fundraising Progress")}
            </h3>

            {isCompleted ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-white p-4 shadow-xs">
                  <p className="text-xs text-slate-500">{t("মোট প্রকল্প ব্যয়", "Total Expense")}</p>
                  <p className="mt-1 text-3xl font-extrabold text-emerald-800">
                    {formatBDT(project.expense, locale)}
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  {t(
                    "এই প্রকল্পটি সফলভাবে সম্পন্ন হয়েছে এবং এর ব্যয় মূল আর্থিক প্রতিবেদনে সংযুক্ত রয়েছে।",
                    "This project has been successfully completed and accounted for in our transparency ledger."
                  )}
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-emerald-800">
                    {t("সংগৃহীত:", "Raised:")} {formatBDT(project.raised, locale)}
                  </span>
                  <span className="text-slate-600">
                    {t("লক্ষ্য:", "Target:")} {formatBDT(project.target, locale)}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-200">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <Link
                  href={`/donate?project=${encodeURIComponent(project.title_bn)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>{t("এই প্রকল্পে দান করুন", "Support This Project")}</span>
                </Link>
              </div>
            )}
          </aside>
        </div>
      </article>
    </main>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Download, FileCheck2, SearchCheck, ShieldCheck } from "lucide-react";
import type { PublicSiteData } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatBDT, formatDate } from "@/lib/format";

export function TransparencyClient({ data }: { data: PublicSiteData }) {
  const { locale, t } = useLanguage();
  const completedProjects = data.projects.filter(
    (p) => p.type === "completed" && p.status === "published"
  );
  const totalSpent = completedProjects.reduce((sum, p) => sum + Number(p.expense || 0), 0);

  return (
    <main className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("জবাবদিহিতা ও আমানত", "Financial Accountability")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("স্বচ্ছতা ও আর্থিক প্রতিবেদন", "Transparency & Audit Reports")}
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-emerald-100/90 sm:text-base">
          {t(
            "ধারা ৫ ও ১৪ অনুযায়ী প্রতিটি তহবিলের আয়-ব্যয় এবং সম্পন্ন প্রকল্পের হিসাব দাতাদের জন্য উন্মুক্ত রাখা হয়েছে।",
            "In accordance with Articles 5 & 14, all project expenditures, financial summaries, and audit reports are openly accessible."
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 rounded-full bg-[#4ec424] px-5 py-2.5 text-xs font-bold text-emerald-950 hover:bg-[#5cd630]"
          >
            <SearchCheck className="h-4 w-4" />
            <span>{t("রসিদ নম্বর যাচাই করুন", "Verify Donation Receipt")}</span>
          </Link>
        </div>
      </div>

      {/* Financial & Audit Reports Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-emerald-950">
              {t("প্রকাশিত আর্থিক ও বার্ষিক প্রতিবেদন", "Published Financial & Annual Reports")}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(
                "শূরা কমিটি কর্তৃক পর্যালোচিত মাসিক, প্রকল্পভিত্তিক ও বার্ষিক হিসাব",
                "Monthly, project-wise, and annual statements reviewed by the Shura Council"
              )}
            </p>
          </div>
          <FileCheck2 className="hidden h-7 w-7 text-emerald-700 sm:block" />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {data.reports.map((report) => {
            const title = pickText(locale, report.title_bn, report.title_en);
            const summary = pickText(locale, report.summary_bn, report.summary_en);
            return (
              <article
                key={report.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800">
                      {report.period_label}
                    </span>
                    <span className="text-slate-500">
                      {formatDate(report.published_at, locale)}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-emerald-950">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary}</p>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-emerald-50/70 p-2.5">
                      <p className="text-slate-500">{t("মোট সংগ্রহ", "Total Income")}</p>
                      <p className="mt-0.5 font-bold text-emerald-900">
                        {formatBDT(report.total_income, locale)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="text-slate-500">{t("মোট ব্যয়", "Total Expense")}</p>
                      <p className="mt-0.5 font-bold text-slate-800">
                        {formatBDT(report.total_expense, locale)}
                      </p>
                    </div>
                  </div>
                  {report.pdf_url ? (
                    <a
                      href={report.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t("PDF রিপোর্ট ডাউনলোড", "Download PDF Report")}</span>
                    </a>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      <span>{t("শূরা অনুমোদিত সারাংশ", "Shura Verified Summary")}</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Project-by-Project Expenditure Ledger */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-emerald-950">
              {t("সম্পন্ন প্রকল্পের খাতওয়ারি ব্যয় বিবরণী", "Project Expenditure Ledger")}
            </h2>
            <p className="text-sm text-slate-600">
              {t("প্রতিটি সম্পন্ন প্রকল্পের ব্যয় ও দায়িত্বশীল জিম্মাদার", "Audited cost & assigned custodian per project")}
            </p>
          </div>
          <p className="rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-900">
            {t("সর্বমোট ব্যয়:", "Grand Total:")} {formatBDT(totalSpent, locale)}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-950/10 bg-white shadow-xs">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-emerald-50/70 text-xs font-bold uppercase text-emerald-950">
              <tr>
                <th className="px-5 py-3.5">{t("প্রকল্পের নাম", "Project")}</th>
                <th className="px-5 py-3.5">{t("তারিখ", "Date")}</th>
                <th className="px-5 py-3.5">{t("এলাকা", "Location")}</th>
                <th className="px-5 py-3.5">{t("জিম্মাদার", "Custodian")}</th>
                <th className="px-5 py-3.5 text-right">{t("মোট ব্যয়", "Expense")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {completedProjects.map((project) => (
                <tr key={project.id} className="hover:bg-emerald-50/30">
                  <td className="px-5 py-3.5 font-semibold text-emerald-950">
                    <Link href={`/campaigns/${project.slug}`} className="hover:underline">
                      {pickText(locale, project.title_bn, project.title_en)}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {formatDate(project.date, locale)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {pickText(locale, project.location_bn, project.location_en)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {pickText(locale, project.jimmadar_bn, project.jimmadar_en)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-emerald-800">
                    {formatBDT(project.expense, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

"use client";

import React from "react";
import type { PublicSiteData } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { ZakatCalculator } from "@/components/tools/ZakatCalculator";
import { IslamicCalendar } from "@/components/tools/IslamicCalendar";
import { LibraryExplorer } from "@/components/tools/LibraryExplorer";

export function ToolsClient({ data }: { data: PublicSiteData }) {
  const { t } = useLanguage();

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("কমিউনিটি রিসোর্স", "Community Resources")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("যাকাত ক্যালকুলেটর, হিজরি ক্যালেন্ডার ও লাইব্রেরি", "Zakat Calculator, Hijri Calendar & Library")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
          {t(
            "দৈনন্দিন দ্বীনি প্রয়োজনে সঠিক যাকাত হিসাব, হিজরি তারিখ রূপান্তর এবং ইসলামি বইয়ের সংগ্রহ ব্যবহার করুন।",
            "Calculate your Zakat obligation, convert Hijri-Gregorian dates, and explore our Islamic library."
          )}
        </p>
      </div>

      <ZakatCalculator />
      <IslamicCalendar />
      <LibraryExplorer books={data.books} />
    </main>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, HeartHandshake, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { formatBDT } from "@/lib/format";

export function ZakatCalculator() {
  const { locale, t } = useLanguage();

  const [nisab, setNisab] = useState(75000);
  const [cash, setCash] = useState(0);
  const [bank, setBank] = useState(0);
  const [gold, setGold] = useState(0);
  const [silver, setSilver] = useState(0);
  const [business, setBusiness] = useState(0);
  const [receivable, setReceivable] = useState(0);
  const [liability, setLiability] = useState(0);

  const totalAssets = cash + bank + gold + silver + business + receivable;
  const netWealth = Math.max(totalAssets - liability, 0);
  const zakatPayable = nisab > 0 && netWealth >= nisab ? Math.round(netWealth * 0.025) : 0;

  const handleReset = () => {
    setNisab(75000);
    setCash(0);
    setBank(0);
    setGold(0);
    setSilver(0);
    setBusiness(0);
    setReceivable(0);
    setLiability(0);
  };

  const fields = [
    {
      id: "nisab",
      label: t("নিসাব মূল্য (টাকা)", "Nisab Threshold (BDT)"),
      value: nisab,
      setter: setNisab,
    },
    {
      id: "cash",
      label: t("নগদ টাকা", "Cash in Hand"),
      value: cash,
      setter: setCash,
    },
    {
      id: "bank",
      label: t("ব্যাংক ব্যালেন্স", "Bank Balance"),
      value: bank,
      setter: setBank,
    },
    {
      id: "gold",
      label: t("স্বর্ণের বর্তমান মূল্য", "Gold Value"),
      value: gold,
      setter: setGold,
    },
    {
      id: "silver",
      label: t("রূপার বর্তমান মূল্য", "Silver Value"),
      value: silver,
      setter: setSilver,
    },
    {
      id: "business",
      label: t("ব্যবসার পণ্য / স্টক", "Business Inventory / Stock"),
      value: business,
      setter: setBusiness,
    },
    {
      id: "receivable",
      label: t("পাওনা / বিনিয়োগ", "Receivables & Investments"),
      value: receivable,
      setter: setReceivable,
    },
    {
      id: "liability",
      label: t("বাদযোগ্য ঋণ / দায়", "Deductible Debts & Liabilities"),
      value: liability,
      setter: setLiability,
    },
  ];

  return (
    <div id="zakat" className="grid gap-8 lg:grid-cols-12">
      <div className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
              <Calculator className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                {t("যাকাত ক্যালকুলেটর", "Zakat Calculator")}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  "নিসাব অতিক্রম করলে মোট যাকাতযোগ্য সম্পদের ২.৫% হিসেবে প্রযোজ্য যাকাত দেখাবে",
                  "Calculates 2.5% Zakat automatically when net assets meet the Nisab threshold"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t("রিসেট", "Reset")}</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.id} className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">{field.label}</span>
              <input
                type="number"
                min={0}
                value={field.value}
                onChange={(e) => field.setter(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm font-semibold text-emerald-950 outline-none transition-colors focus:border-emerald-600 focus:bg-white"
              />
            </label>
          ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          {t(
            "নিসাব মূল্য স্থানীয় স্বর্ণ বা রূপার বাজারদর অনুযায়ী সমন্বয় করে নিন। জটিল ব্যবসায়িক হিসাবের ক্ষেত্রে আলেমদের পরামর্শ নিন।",
            "Adjust the Nisab threshold according to current local silver/gold market rates. Consult a qualified scholar for complex portfolios."
          )}
        </p>
      </div>

      <aside className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-6 text-white shadow-lg sm:p-8 lg:col-span-4">
        <div className="space-y-5">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            {t("তাৎক্ষণিক হিসাব", "Live Zakat Summary")}
          </span>

          <div>
            <p className="text-xs text-emerald-200">
              {t("মোট যাকাতযোগ্য সম্পদ", "Net Zakatable Wealth")}
            </p>
            <p className="mt-1 text-2xl font-bold text-white">
              {formatBDT(netWealth, locale)}
            </p>
          </div>

          <div className="border-t border-white/15 pt-4">
            <p className="text-xs text-emerald-200">
              {t("প্রযোজ্য যাকাত (২.৫%)", "Zakat Payable (2.5%)")}
            </p>
            <p className="mt-1 text-4xl font-extrabold text-[#4ec424]">
              {formatBDT(zakatPayable, locale)}
            </p>
          </div>

          <p className="rounded-2xl bg-white/10 p-3.5 text-xs leading-relaxed text-emerald-100">
            {totalAssets === 0 && liability === 0
              ? t(
                  "আপনার সম্পদের তথ্য লিখলে এখানে হিসাব প্রদর্শিত হবে।",
                  "Enter your assets and liabilities to calculate your Zakat."
                )
              : zakatPayable > 0
                ? t(
                    "আপনার সম্পদ নিসাব অতিক্রম করেছে। নির্ধারিত যাকাত ২.৫% হিসেবে প্রদর্শিত হয়েছে।",
                    "Your net wealth exceeds Nisab. Your 2.5% Zakat obligation is shown above."
                  )
                : t(
                    "বর্তমান হিসাব অনুযায়ী নিসাব পূর্ণ হয়নি, তাই যাকাত ফরজ নয়।",
                    "Your net wealth is currently below the Nisab threshold."
                  )}
          </p>
        </div>

        <Link
          href={`/donate?fund=zakat${zakatPayable > 0 ? `&amount=${zakatPayable}` : ""}`}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4ec424] px-5 py-3.5 text-sm font-bold text-emerald-950 transition-colors hover:bg-[#5cd630]"
        >
          <HeartHandshake className="h-4 w-4" />
          <span>{t("যাকাত ফান্ডে দান করুন", "Pay Zakat to Fund")}</span>
        </Link>
      </aside>
    </div>
  );
}

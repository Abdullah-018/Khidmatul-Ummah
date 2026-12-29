"use client";

import React, { useMemo, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { formatDate, formatNumber } from "@/lib/format";

const HIJRI_MONTHS_BN = [
  "মুহাররম",
  "সফর",
  "রবিউল আউয়াল",
  "রবিউস সানি",
  "জুমাদাল উলা",
  "জুমাদাস সানি",
  "রজব",
  "শাবান",
  "রমজান",
  "শাওয়াল",
  "জিলকদ",
  "জিলহজ",
];

const HIJRI_MONTHS_EN = [
  "Muharram",
  "Safar",
  "Rabi al-Awwal",
  "Rabi al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Shaban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qadah",
  "Dhu al-Hijjah",
];

const ISLAMIC_EVENTS = [
  { month: 1, day: 1, bn: "হিজরি নববর্ষ", en: "Islamic New Year" },
  { month: 1, day: 10, bn: "আশুরা", en: "Day of Ashura" },
  { month: 7, day: 27, bn: "ইসরা ও মিরাজ স্মরণ", en: "Isra & Miraj" },
  { month: 8, day: 15, bn: "শবে বরাত স্মরণ", en: "Mid-Shaban" },
  { month: 9, day: 1, bn: "রমজান শুরু", en: "Start of Ramadan" },
  { month: 9, day: 27, bn: "লাইলাতুল কদর স্মরণ", en: "Laylat al-Qadr (27th)" },
  { month: 10, day: 1, bn: "ঈদুল ফিতর", en: "Eid al-Fitr" },
  { month: 12, day: 9, bn: "আরাফার দিন", en: "Day of Arafah" },
  { month: 12, day: 10, bn: "ঈদুল আজহা", en: "Eid al-Adha" },
];

function getHijriParts(date: Date): { day: number; month: number; year: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }).formatToParts(date);
    return {
      day: Number(parts.find((p) => p.type === "day")?.value || 0),
      month: Number(parts.find((p) => p.type === "month")?.value || 0),
      year: Number(parts.find((p) => p.type === "year")?.value || 0),
    };
  } catch {
    return null;
  }
}

export function IslamicCalendar() {
  const { locale, t } = useLanguage();
  const [cursor, setCursor] = useState(() => new Date());
  const [convertInput, setConvertInput] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  const monthNames = locale === "en" ? HIJRI_MONTHS_EN : HIJRI_MONTHS_BN;
  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const { leadingBlanks, days, hijriRange, monthEvents } = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const blanks = (firstDay.getDay() + 6) % 7;

    const list = Array.from({ length: totalDays }, (_, idx) => {
      const date = new Date(year, month, idx + 1);
      const hijri = getHijriParts(date);
      const event = hijri
        ? ISLAMIC_EVENTS.find((ev) => ev.month === hijri.month && ev.day === hijri.day)
        : undefined;
      return { date, hijri, event };
    });

    const firstH = list[0]?.hijri;
    const lastH = list[list.length - 1]?.hijri;
    let range = "";
    if (firstH && lastH) {
      const m1 = monthNames[firstH.month - 1] || "";
      const m2 = monthNames[lastH.month - 1] || "";
      range =
        m1 === m2
          ? `${m1} ${formatNumber(firstH.year, locale)}`
          : `${m1} – ${m2} ${formatNumber(lastH.year, locale)}`;
    }

    const events = list.filter((d) => Boolean(d.event));
    return { leadingBlanks: blanks, days: list, hijriRange: range, monthEvents: events };
  }, [year, month, locale, monthNames]);

  const today = new Date();
  const todayHijri = getHijriParts(today);
  const convertedDate = convertInput ? new Date(`${convertInput}T00:00:00`) : null;
  const convertedHijri = convertedDate ? getHijriParts(convertedDate) : null;

  const weekdays =
    locale === "en"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি", "রবি"];

  const formatHijriFull = (h: { day: number; month: number; year: number } | null) => {
    if (!h) return "-";
    const mName = monthNames[h.month - 1] || "";
    return locale === "en"
      ? `${h.day} ${mName} ${h.year} AH`
      : `${formatNumber(h.day, "bn")} ${mName} ${formatNumber(h.year, "bn")} হিজরি`;
  };

  return (
    <div id="calendar" className="grid gap-8 lg:grid-cols-12">
      <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-xs sm:p-8 lg:col-span-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous Month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-emerald-50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="text-center">
            <h2 className="text-lg font-bold text-emerald-950 sm:text-xl">
              {new Intl.DateTimeFormat(locale === "en" ? "en-US" : "bn-BD", {
                month: "long",
                year: "numeric",
              }).format(new Date(year, month, 1))}
            </h2>
            <p className="text-xs font-semibold text-emerald-700">{hijriRange}</p>
          </div>

          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next Month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-emerald-50"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-500">
          {weekdays.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} className="h-14 rounded-xl bg-slate-50/40 sm:h-16" />
          ))}

          {days.map(({ date, hijri, event }) => {
            const isToday =
              date.getFullYear() === today.getFullYear() &&
              date.getMonth() === today.getMonth() &&
              date.getDate() === today.getDate();

            return (
              <div
                key={date.toISOString()}
                className={`flex h-14 flex-col justify-between rounded-xl border p-1.5 sm:h-16 sm:p-2 ${
                  isToday
                    ? "border-emerald-600 bg-emerald-700 text-white shadow-xs"
                    : event
                      ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                      : "border-slate-100 bg-white text-slate-800"
                }`}
              >
                <span className="text-xs font-bold sm:text-sm">
                  {formatNumber(date.getDate(), locale)}
                </span>
                <span
                  className={`text-[10px] font-medium sm:text-xs ${
                    isToday ? "text-emerald-100" : "text-emerald-700"
                  }`}
                >
                  {hijri ? formatNumber(hijri.day, locale) : "-"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-3xl bg-emerald-900 p-6 text-white shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <CalendarIcon className="h-4 w-4" />
            <span>{t("আজকের তারিখ", "Today")}</span>
          </div>
          <p className="mt-2 text-xl font-bold">{formatHijriFull(todayHijri)}</p>
          <p className="mt-1 text-xs text-emerald-200">
            {formatDate(today.toISOString(), locale)}
          </p>
          <button
            type="button"
            onClick={() => setCursor(new Date())}
            className="mt-4 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/25"
          >
            {t("আজকের মাস দেখুন", "Jump to Current Month")}
          </button>
        </div>

        <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-emerald-950">
            {t("তারিখ রূপান্তর (ইংরেজি → হিজরি)", "Date Converter")}
          </h3>
          <input
            type="date"
            value={convertInput}
            onChange={(e) => setConvertInput(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
          />
          <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
            {convertedHijri ? formatHijriFull(convertedHijri) : t("তারিখ নির্বাচন করুন", "Select a date")}
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-950/10 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-emerald-950">
            {t("এই মাসের বিশেষ ইসলামিক দিন", "Notable Dates This Month")}
          </h3>
          {monthEvents.length ? (
            <ul className="mt-3 space-y-2.5">
              {monthEvents.map((item) => (
                <li
                  key={item.date.toISOString()}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs"
                >
                  <p className="font-bold text-emerald-950">
                    {locale === "en" ? item.event?.en : item.event?.bn}
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    {formatDate(item.date.toISOString(), locale)} • {formatHijriFull(item.hijri)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              {t(
                "এই ইংরেজি মাসে নির্ধারিত বিশেষ ইসলামিক দিন নেই।",
                "No major Islamic observance dates fall in this calendar month."
              )}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

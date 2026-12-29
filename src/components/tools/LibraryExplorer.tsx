"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import type { BookItem } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatNumber } from "@/lib/format";

export function LibraryExplorer({ books }: { books: BookItem[] }) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const cat = pickText(locale, b.category_bn, b.category_en);
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [books, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      const name = pickText(locale, b.name_bn, b.name_en);
      const author = pickText(locale, b.author_bn, b.author_en);
      const cat = pickText(locale, b.category_bn, b.category_en);
      const matchesQ =
        !q || `${name} ${author} ${cat} ${b.language}`.toLowerCase().includes(q);
      const matchesCat = !category || cat === category;
      return matchesQ && matchesCat;
    });
  }, [books, query, category, locale]);

  return (
    <div id="library" className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-emerald-950">
            {t("ইসলামি ডিজিটাল ও কমিউনিটি লাইব্রেরি", "Islamic Community Library")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t(
              "খিদমাতুল উম্মাহ-এর লাইব্রেরিতে সংরক্ষিত কিতাব ও অধ্যয়ন সামগ্রী",
              "Browse authentic Islamic texts and community library collections"
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("বই বা লেখক খুঁজুন...", "Search book or author...")}
              className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-600"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 outline-none focus:border-emerald-600"
          >
            <option value="">{t("সব ক্যাটাগরি", "All Categories")}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((book) => {
          const title = pickText(locale, book.name_bn, book.name_en);
          const author = pickText(locale, book.author_bn, book.author_en);
          const cat = pickText(locale, book.category_bn, book.category_en);
          const desc = pickText(locale, book.description_bn, book.description_en);
          return (
            <article
              key={book.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs"
            >
              <div className="flex h-36 items-center justify-between bg-gradient-to-br from-emerald-800 to-emerald-950 p-5 text-white">
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={title}
                    className="h-full w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                      {cat}
                    </span>
                    <h3 className="text-lg font-bold leading-snug">{title}</h3>
                  </div>
                )}
                {!book.cover_url && <BookOpen className="h-9 w-9 shrink-0 text-emerald-300/60" />}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-700">{author}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      book.status === "available"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {book.status === "available"
                      ? t("উপলব্ধ", "Available")
                      : t("সংগ্রহে নেই", "Unavailable")}
                  </span>
                </div>
                <p className="flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>
                    {t("ভাষা:", "Language:")} {book.language}
                  </span>
                  <span className="font-bold text-emerald-900">
                    {t("কপি:", "Copies:")} {formatNumber(book.quantity, locale)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

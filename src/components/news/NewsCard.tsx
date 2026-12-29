"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink, Newspaper, User } from "lucide-react";
import type { NewsPost } from "@/types/database";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";
import { formatDate } from "@/lib/format";

export function NewsCard({ post }: { post: NewsPost }) {
  const { locale, t } = useLanguage();
  const title = pickText(locale, post.title_bn, post.title_en);
  const summary = pickText(locale, post.summary_bn, post.summary_en);
  const author = pickText(locale, post.author_bn, post.author_en);

  const badge = (() => {
    switch (post.category) {
      case "launch":
        return {
          label: t("নতুন প্রকল্প ঘোষণা", "Project Launch"),
          cls: "bg-amber-100 text-amber-900",
        };
      case "completion":
        return {
          label: t("সমাপ্তি প্রতিবেদন", "Completion Report"),
          cls: "bg-emerald-100 text-emerald-900",
        };
      case "story":
        return {
          label: t("মাঠ পর্যায়ের আপডেট", "Field Story"),
          cls: "bg-sky-100 text-sky-900",
        };
      default:
        return {
          label: t("বিশেষ ঘোষণা", "Announcement"),
          cls: "bg-slate-100 text-slate-800",
        };
    }
  })();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-600/30 hover:shadow-md">
      <Link href={`/news/${post.slug}`} className="block h-44 w-full overflow-hidden">
        {post.cover_image ? (
          <img
            src={post.cover_image}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="islamic-pattern flex h-full flex-col justify-between p-5 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${badge.cls}`}>
                {badge.label}
              </span>
              <Newspaper className="h-5 w-5 text-emerald-300/80" />
            </div>
            <p className="line-clamp-2 text-base font-bold leading-snug text-emerald-50">
              {title}
            </p>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-emerald-700" />
            {formatDate(post.published_at, locale)}
          </span>
          {author && (
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5 text-emerald-700" />
              {author}
            </span>
          )}
        </div>

        <h3 className="mb-2 text-lg font-bold leading-snug text-emerald-950 group-hover:text-emerald-700">
          <Link href={`/news/${post.slug}`}>{title}</Link>
        </h3>
        <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {summary}
        </p>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <Link
            href={`/news/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-950"
          >
            <span>{t("বিস্তারিত সংবাদ পড়ুন", "Read Full Update")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {post.facebook_post_url && (
            <a
              href={post.facebook_post_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
            >
              <span>Facebook</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

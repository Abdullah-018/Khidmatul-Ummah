"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send, Users } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { pickText } from "@/lib/i18n";

export function ContactClient({
  settings,
}: {
  settings?: Record<string, { bn: string; en: string }>;
}) {
  const { locale, t } = useLanguage();

  const contactAddress =
    pickText(locale, settings?.contact_address?.bn, settings?.contact_address?.en) ||
    t(
      "গ্রামঃ চালা, ডাকঘরঃ চালা, থানাঃ হরিরামপুর, জেলাঃ মানিকগঞ্জ",
      "Village: Chala, Post: Chala, Thana: Harirampur, District: Manikganj"
    );
  const contactPhone =
    pickText(locale, settings?.contact_phone?.bn, settings?.contact_phone?.en) ||
    "01814175662";
  const contactEmail =
    pickText(locale, settings?.contact_email?.bn, settings?.contact_email?.en) ||
    "abdullahyz018@gmail.com";
  const facebookUrl =
    settings?.facebook_url?.bn || "https://www.facebook.com/share/1BSDgkgpYw/";
  const messengerUrl =
    settings?.messenger_url?.bn ||
    "https://m.me/j/AbZQ4gKHfIC8Ln7o/?send_source=gc%3Acopy_invite_link_t";
  const [type, setType] = useState<"contact" | "volunteer">("contact");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [skills, setSkills] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !message.trim()) {
      setError(t("নাম এবং বার্তা আবশ্যক।", "Name and message are required."));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, mobile, email, subject, skills, message }),
      });
      if (!res.ok) {
        setError(t("জমা দেওয়া যায়নি।", "Submission failed."));
        return;
      }
      setSubmitted(true);
      setName("");
      setMobile("");
      setEmail("");
      setSubject("");
      setSkills("");
      setMessage("");
    } catch {
      setError(t("নেটওয়ার্ক সমস্যা হয়েছে।", "Network error."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-8 text-white sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          {t("যোগাযোগ ও অংশগ্রহণ", "Get in Touch")}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("যোগাযোগ ও স্বেচ্ছাসেবক নিবন্ধন", "Contact & Volunteer Registration")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
          {t(
            "প্রকল্প সংক্রান্ত যেকোনো তথ্য, অনুদান সহায়তা বা স্বেচ্ছাসেবক হিসেবে যুক্ত হতে আমাদের সাথে যোগাযোগ করুন।",
            "Reach out for partnership inquiries, donor support, or to volunteer in our community initiatives."
          )}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-emerald-950">
              {t("অফিসিয়াল যোগাযোগের ঠিকানা", "Foundation Contact Details")}
            </h2>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>{contactAddress}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-emerald-700" />
                <a href={`tel:${contactPhone}`} className="hover:underline">
                  {contactPhone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-emerald-700" />
                <a href={`mailto:${contactEmail}`} className="hover:underline">
                  {contactEmail}
                </a>
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-950/10 bg-emerald-50/70 p-6 space-y-4">
            <h3 className="text-base font-bold text-emerald-950">
              {t("অফিসিয়াল চ্যানেল ও QR স্ক্যান", "Official Channels & QR Connect")}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-white p-3 text-center hover:shadow-sm"
              >
                <img
                  src="/images/qr-facebook.png"
                  alt="Facebook QR"
                  className="h-24 w-24 object-contain"
                />
                <span className="mt-2 text-xs font-bold text-emerald-900">Facebook Page</span>
              </a>
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-white p-3 text-center hover:shadow-sm"
              >
                <img
                  src="/images/qr-messenger.png"
                  alt="Messenger QR"
                  className="h-24 w-24 object-contain"
                />
                <span className="mt-2 text-xs font-bold text-emerald-900">Messenger Group</span>
              </a>
            </div>
          </div>
        </div>

        <form
          id="volunteer"
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <div className="inline-flex rounded-full bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setType("contact");
                setSubmitted(false);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                type === "contact" ? "bg-emerald-700 text-white" : "text-slate-600"
              }`}
            >
              {t("সাধারণ বার্তা", "General Inquiry")}
            </button>
            <button
              type="button"
              onClick={() => {
                setType("volunteer");
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                type === "volunteer" ? "bg-emerald-700 text-white" : "text-slate-600"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>{t("স্বেচ্ছাসেবক আবেদন", "Volunteer Application")}</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {t("পূর্ণ নাম *", "Full Name *")}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {t("মোবাইল নম্বর", "Mobile Number")}
              </span>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {t("ইমেইল", "Email")}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </label>
            {type === "volunteer" ? (
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("দক্ষতা / আগ্রহী বিভাগ", "Skills / Preferred Wing")}
                </span>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder={t("ত্রাণ, শিক্ষা, মিডিয়া, হিসাব...", "Relief, Education, Media...")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {t("বিষয়", "Subject")}
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </label>
            )}
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">
              {type === "volunteer"
                ? t("কেন স্বেচ্ছাসেবক হিসেবে যুক্ত হতে চান? *", "Why would you like to volunteer? *")
                : t("আপনার বার্তা *", "Your Message *")}
            </span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          {submitted && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                {t(
                  "ধন্যবাদ! আপনার বার্তা সফলভাবে গ্রহণ করা হয়েছে।",
                  "Thank you! Your submission has been received."
                )}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>
              {submitting
                ? t("পাঠানো হচ্ছে...", "Submitting...")
                : type === "volunteer"
                  ? t("আবেদন জমা দিন", "Submit Application")
                  : t("বার্তা পাঠান", "Send Message")}
            </span>
          </button>
        </form>
      </div>
    </main>
  );
}

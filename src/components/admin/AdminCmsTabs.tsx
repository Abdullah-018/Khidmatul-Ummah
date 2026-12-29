"use client";

import React, { useState } from "react";
import { Download, Pencil, Save, Trash2 } from "lucide-react";
import type {
  AuditLog,
  BeneficiaryRecord,
  BookItem,
  ContactMessage,
  DonationAccount,
  DonationRecord,
  DonorRecord,
  FinancialReport,
  NewsPost,
  ProjectItem,
  ReminderItem,
  ShuraMember,
} from "@/types/database";
import { adminCreate, adminDelete, adminUpdate, adminUpsertSettings } from "@/lib/admin-api";
import { SEED_SITE_DATA } from "@/lib/seed-data";
import { formatDate } from "@/lib/format";

export function RemindersTab({
  reminders,
  setReminders,
  notify,
}: {
  reminders: ReminderItem[];
  setReminders: React.Dispatch<React.SetStateAction<ReminderItem[]>>;
  notify: (text: string, type?: "ok" | "err") => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    type_bn: "কুরআন",
    type_en: "Quran",
    category_bn: "দান",
    category_en: "Charity",
    reference_bn: "",
    reference_en: "",
    text_bn: "",
    text_en: "",
    active: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      type_bn: "কুরআন",
      type_en: "Quran",
      category_bn: "দান",
      category_en: "Charity",
      reference_bn: "",
      reference_en: "",
      text_bn: "",
      text_en: "",
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            if (editingId) {
              const updated = await adminUpdate<ReminderItem>("reminders", editingId, form);
              setReminders((prev) => prev.map((r) => (r.id === editingId ? updated : r)));
              notify("স্মরণিকা আপডেট হয়েছে।");
            } else {
              const created = await adminCreate<ReminderItem>("reminders", form);
              setReminders((prev) => [created, ...prev]);
              notify("নতুন কুরআন/হাদিস স্মরণিকা যুক্ত হয়েছে।");
            }
            resetForm();
          } catch (err) {
            notify(String(err), "err");
          }
        }}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-emerald-950">
            {editingId ? "স্মরণিকা এডিট করুন" : "নতুন কুরআন / হাদিস স্মরণিকা যোগ করুন"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border px-3 py-1 text-xs font-bold text-slate-600"
            >
              বাতিল
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={form.type_bn}
            onChange={(e) =>
              setForm({
                ...form,
                type_bn: e.target.value,
                type_en: e.target.value === "কুরআন" ? "Quran" : "Hadith",
              })
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="কুরআন">কুরআন</option>
            <option value="হাদিস">হাদিস</option>
          </select>
          <input
            placeholder="বিষয় (যেমন: দান / সদকা)"
            value={form.category_bn}
            onChange={(e) => setForm({ ...form, category_bn: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            placeholder="রেফারেন্স (বাংলা)"
            value={form.reference_bn}
            onChange={(e) => setForm({ ...form, reference_bn: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            placeholder="Reference (English)"
            value={form.reference_en}
            onChange={(e) => setForm({ ...form, reference_en: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea
            rows={2}
            required
            placeholder="আয়াত / হাদিস অনুবাদ (বাংলা) *"
            value={form.text_bn}
            onChange={(e) => setForm({ ...form, text_bn: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Translation (English)"
            value={form.text_en}
            onChange={(e) => setForm({ ...form, text_en: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white"
        >
          {editingId ? "আপডেট করুন" : "স্মরণিকা সেভ করুন"}
        </button>
      </form>

      <div className="space-y-3">
        {reminders.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                {r.type_bn} • {r.reference_bn}
              </span>
              <p className="mt-1 text-sm text-emerald-950">{r.text_bn}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(r.id);
                  setForm({
                    type_bn: r.type_bn,
                    type_en: r.type_en,
                    category_bn: r.category_bn,
                    category_en: r.category_en,
                    reference_bn: r.reference_bn,
                    reference_en: r.reference_en,
                    text_bn: r.text_bn,
                    text_en: r.text_en,
                    active: r.active,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>এডিট</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await adminDelete("reminders", r.id);
                  setReminders((prev) => prev.filter((x) => x.id !== r.id));
                  notify("স্মরণিকা ডিলিট হয়েছে।");
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>ডিলিট</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const EDITABLE_SETTING_KEYS = [
  { key: "organization_name", group: "identity", label: "সংগঠনের নাম (Organization Name)" },
  { key: "slogan", group: "identity", label: "স্লোগান (Slogan)" },
  { key: "hero_eyebrow", group: "hero", label: "হিরো ট্যাগলাইন (Hero Eyebrow)" },
  { key: "hero_title", group: "hero", label: "হিরো প্রধান শিরোনাম (Hero Title)" },
  { key: "hero_copy", group: "hero", label: "হিরো বিবরণ (Hero Subtitle)", multiline: true },
  { key: "contact_address", group: "contact", label: "অফিস ঠিকানা (Address)" },
  { key: "contact_email", group: "contact", label: "অফিসিয়াল ইমেইল (Email)" },
  { key: "contact_phone", group: "contact", label: "হটলাইন / ফোন নম্বর (Phone)" },
  { key: "facebook_url", group: "social", label: "ফেসবুক পেজ URL" },
  { key: "messenger_url", group: "social", label: "মেসেঞ্জার গ্রুপ URL" },
  { key: "zakat_fund_desc", group: "funds", label: "১. যাকাত ফান্ড বিবরণ (Zakat Fund Description)", multiline: true },
  { key: "general_fund_desc", group: "funds", label: "২. সাধারণ ফান্ড বিবরণ (General Fund Description)", multiline: true },
  {
    key: "beneficiary_families_count",
    group: "stats",
    label: "ফলব্যাক উপকারভোগী পরিবারের সংখ্যা (উপকারভোগী ডাটাবেজ খালি থাকলে)",
  },
];

export function SettingsTab({
  initialSettings,
  notify,
}: {
  initialSettings: { key: string; group_name: string; value_bn: string; value_en: string }[];
  notify: (text: string, type?: "ok" | "err") => void;
}) {
  const [values, setValues] = useState<Record<string, { bn: string; en: string }>>(() => {
    const map: Record<string, { bn: string; en: string }> = { ...SEED_SITE_DATA.settings };
    for (const row of initialSettings) {
      map[row.key] = { bn: row.value_bn, en: row.value_en };
    }
    return map;
  });
  const [saving, setSaving] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          const items = EDITABLE_SETTING_KEYS.map((meta) => ({
            key: meta.key,
            group_name: meta.group,
            value_bn: values[meta.key]?.bn || "",
            value_en: values[meta.key]?.en || "",
          }));
          await adminUpsertSettings(items);
          notify("ওয়েবসাইটের সব লেখা ও সেটিংস সফলভাবে আপডেট হয়েছে!");
        } catch (err) {
          notify(String(err), "err");
        } finally {
          setSaving(false);
        }
      }}
      className="space-y-6 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-emerald-950">
            ওয়েবসাইট টেক্সট ইডিটর ও সেটিংস (বাংলা ও ইংরেজি)
          </h2>
          <p className="text-xs text-slate-500">
            এখান থেকে হোমপেজের শিরোনাম, স্লোগান, যোগাযোগের ঠিকানা ও সোশ্যাল লিংক সরাসরি এডিট করতে পারবেন।
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "সেভ হচ্ছে..." : "সব পরিবর্তন সেভ করুন"}</span>
        </button>
      </div>

      <div className="space-y-5">
        {EDITABLE_SETTING_KEYS.map((field) => {
          const current = values[field.key] || { bn: "", en: "" };
          return (
            <div key={field.key} className="space-y-2 rounded-xl bg-slate-50/70 p-4">
              <p className="text-xs font-bold text-emerald-950">{field.label}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {field.multiline ? (
                  <>
                    <textarea
                      rows={2}
                      placeholder="বাংলা টেক্সট"
                      value={current.bn}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.key]: { ...current, bn: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="English Text"
                      value={current.en}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.key]: { ...current, en: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      placeholder="বাংলা টেক্সট"
                      value={current.bn}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.key]: { ...current, bn: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="English Text"
                      value={current.en}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [field.key]: { ...current, en: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </form>
  );
}

export function InboxTab({
  messages,
  setMessages,
  notify,
}: {
  messages: ContactMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ContactMessage[]>>;
  notify: (text: string, type?: "ok" | "err") => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-emerald-950">যোগাযোগ ও স্বেচ্ছাসেবক আবেদন</h2>
      <div className="space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                {m.type === "volunteer" ? "স্বেচ্ছাসেবক" : "বার্তা"} • {m.status}
              </span>
              <p className="mt-1 text-sm font-bold text-emerald-950">
                {m.name} ({m.mobile || m.email})
              </p>
              {m.skills && (
                <p className="text-xs font-semibold text-emerald-700">দক্ষতা: {m.skills}</p>
              )}
              <p className="mt-1 text-xs text-slate-600">{m.message}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {m.status !== "resolved" && (
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus = m.status === "new" ? "reviewed" : "resolved";
                    const updated = await adminUpdate<ContactMessage>("contact_messages", m.id, {
                      status: nextStatus,
                    });
                    setMessages((p) => p.map((x) => (x.id === m.id ? updated : x)));
                    notify(`স্ট্যাটাস ${nextStatus} হিসেবে আপডেট হয়েছে।`);
                  }}
                  className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                >
                  {m.status === "new" ? "Reviewed করুন" : "Resolved করুন"}
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await adminDelete("contact_messages", m.id);
                  setMessages((p) => p.filter((x) => x.id !== m.id));
                  notify("বার্তা ডিলিট হয়েছে।");
                }}
                className="rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
              >
                ডিলিট
              </button>
            </div>
          </div>
        ))}
        {!messages.length && (
          <p className="rounded-2xl border bg-white p-6 text-center text-xs text-slate-500">
            কোনো বার্তা নেই।
          </p>
        )}
      </div>
    </div>
  );
}

export function AuditBackupTab({
  logs,
  snapshot,
}: {
  logs: AuditLog[];
  snapshot: {
    projects: ProjectItem[];
    newsPosts: NewsPost[];
    donations: DonationRecord[];
    donors: DonorRecord[];
    beneficiaries: BeneficiaryRecord[];
    accounts: DonationAccount[];
    reports: FinancialReport[];
    books: BookItem[];
    shura: ShuraMember[];
  };
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-emerald-950">সম্পূর্ণ ডাটাবেজ JSON ব্যাকআপ</h2>
          <p className="text-xs text-slate-500">
            সকল প্রজেক্ট, সংবাদ, দান, ডোনার, উপকারভোগী ও প্রতিবেদন ব্যাকআপ ডাউনলোড করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const payload = { exportedAt: new Date().toISOString(), ...snapshot };
            const blob = new Blob([JSON.stringify(payload, null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `khidmatul-ummah-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white"
        >
          <Download className="h-4 w-4" />
          <span>JSON ব্যাকআপ ডাউনলোড</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-white shadow-xs">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="bg-emerald-50 font-bold text-emerald-950">
            <tr>
              <th className="px-4 py-3">সময়</th>
              <th className="px-4 py-3">এডমিন</th>
              <th className="px-4 py-3">অ্যাকশন</th>
              <th className="px-4 py-3">বিবরণ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 text-slate-500">{formatDate(log.created_at, "bn")}</td>
                <td className="px-4 py-3 font-semibold">{log.actor_email}</td>
                <td className="px-4 py-3 font-bold text-emerald-700">{log.action}</td>
                <td className="px-4 py-3">{log.summary}</td>
              </tr>
            ))}
            {!logs.length && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  অডিট লগ এখনো খালি।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

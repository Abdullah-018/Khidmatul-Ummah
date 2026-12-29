import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export async function adminCreate<T>(table: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch("/api/admin/crud", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table, payload }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Create failed");
  return json.data as T;
}

export async function adminUpdate<T>(
  table: string,
  id: string,
  payload: Record<string, unknown>
): Promise<T> {
  const res = await fetch("/api/admin/crud", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table, id, payload }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Update failed");
  return json.data as T;
}

export async function adminDelete(table: string, id: string): Promise<void> {
  const res = await fetch(
    `/api/admin/crud?table=${encodeURIComponent(table)}&id=${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Delete failed");
}

export async function adminUpsertSettings(
  items: { key: string; group_name: string; value_bn: string; value_en: string }[]
): Promise<void> {
  const res = await fetch("/api/admin/crud", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ table: "site_settings", items }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Settings update failed");
}

export async function uploadAssetToBucket(
  bucket: string,
  file: File
): Promise<string> {
  const supabase = createBrowserSupabaseClient();
  if (!supabase) throw new Error("Supabase not configured");
  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => `"${String(r[h] ?? "").replaceAll('"', '""')}"`)
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

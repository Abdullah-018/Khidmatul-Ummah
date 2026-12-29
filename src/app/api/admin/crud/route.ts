import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculateBeneficiaryPriority, slugify } from "@/lib/format";

const ALLOWED_TABLES = new Set([
  "projects",
  "news_posts",
  "donations",
  "donors",
  "beneficiaries",
  "members",
  "member_payments",
  "donation_accounts",
  "financial_reports",
  "books",
  "shura_members",
  "reminders",
  "contact_messages",
  "site_settings",
]);

async function requireActiveAdmin() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { error: NextResponse.json({ error: "Supabase not configured." }, { status: 503 }) };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: adminProfile, error: profileError } = await supabase
    .from("admin_users")
    .select("id, email, full_name, role, active")
    .eq("id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (profileError || !adminProfile) {
    return { error: NextResponse.json({ error: "Forbidden: Active admin role required." }, { status: 403 }) };
  }

  return { supabase, adminProfile };
}

async function writeAuditLog(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>,
  actor: { email: string; role: string },
  action: string,
  entityType: string,
  entityId: string,
  summary: string
) {
  await supabase.from("audit_logs").insert({
    actor_email: actor.email,
    actor_role: actor.role,
    action,
    entity_type: entityType,
    entity_id: entityId,
    summary,
  });
}

export async function POST(request: Request) {
  const auth = await requireActiveAdmin();
  if ("error" in auth) return auth.error;
  const { supabase, adminProfile } = auth;

  try {
    const body = await request.json();
    const table = String(body.table || "");
    const payload = { ...(body.payload || {}) };

    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json({ error: "Invalid table." }, { status: 400 });
    }

    if (table === "projects" && !payload.slug) {
      payload.slug = slugify(payload.title_en || payload.title_bn || "project");
    }

    if (table === "news_posts" && !payload.slug) {
      payload.slug = `${slugify(payload.title_en || payload.title_bn || "news")}-${Date.now().toString().slice(-4)}`;
    }

    if (table === "beneficiaries") {
      payload.priority_score = calculateBeneficiaryPriority({
        family_members: Number(payload.family_members || 1),
        earning_members: Number(payload.earning_members || 0),
        monthly_income: Number(payload.monthly_income || 0),
        previous_aid_count: Number(payload.previous_aid_count || 0),
        has_debt: Boolean(payload.has_debt),
        has_illness: Boolean(payload.has_illness),
        has_disability: Boolean(payload.has_disability),
        category: String(payload.category || ""),
        needs: Array.isArray(payload.needs) ? payload.needs : [],
        verification_status: String(payload.verification_status || "নতুন"),
      });
    }

    if (table === "site_settings") {
      const items = Array.isArray(body.items) ? body.items : [payload];
      const { data, error } = await supabase
        .from("site_settings")
        .upsert(items, { onConflict: "key" })
        .select("*");
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await writeAuditLog(
        supabase,
        adminProfile,
        "UPSERT",
        table,
        items.map((i: { key?: string }) => i.key).join(","),
        `Updated ${items.length} site setting(s)`
      );
      return NextResponse.json({ data });
    }

    if (table === "donations" && !payload.receipt_no) {
      payload.receipt_no = `KU-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    if (table === "members" && !payload.member_code) {
      payload.member_code = `KU-MEM-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    if (table === "member_payments") {
      if (!payload.receipt_no) {
        payload.receipt_no = `KU-HDY-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
      }
      payload.fund = "সাধারণ ফান্ড";
    }

    const { data, error } = await supabase.from(table).insert(payload).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await writeAuditLog(
      supabase,
      adminProfile,
      "CREATE",
      table,
      String(data.id || ""),
      `Created record in ${table}`
    );

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireActiveAdmin();
  if ("error" in auth) return auth.error;
  const { supabase, adminProfile } = auth;

  try {
    const body = await request.json();
    const table = String(body.table || "");
    const id = String(body.id || "");
    const payload = { ...(body.payload || {}) };

    if (!ALLOWED_TABLES.has(table) || !id) {
      return NextResponse.json({ error: "Invalid table or ID." }, { status: 400 });
    }

    if (table === "beneficiaries") {
      payload.priority_score = calculateBeneficiaryPriority({
        family_members: Number(payload.family_members || 1),
        earning_members: Number(payload.earning_members || 0),
        monthly_income: Number(payload.monthly_income || 0),
        previous_aid_count: Number(payload.previous_aid_count || 0),
        has_debt: Boolean(payload.has_debt),
        has_illness: Boolean(payload.has_illness),
        has_disability: Boolean(payload.has_disability),
        category: String(payload.category || ""),
        needs: Array.isArray(payload.needs) ? payload.needs : [],
        verification_status: String(payload.verification_status || "নতুন"),
      });
    }

    const { data, error } = await supabase
      .from(table)
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    // When a donation is verified/approved, auto-upsert donor CRM record if mobile matches
    if (table === "donations" && (payload.status === "Verified" || payload.status === "Approved")) {
      const mobile = String(data.mobile || "").trim();
      if (mobile) {
        const { data: existingDonor } = await supabase
          .from("donors")
          .select("*")
          .eq("mobile", mobile)
          .maybeSingle();

        const { data: allForMobile } = await supabase
          .from("donations")
          .select("amount, created_at")
          .eq("mobile", mobile)
          .in("status", ["Verified", "Approved"]);

        const totalAmount = (allForMobile || []).reduce((s, r) => s + Number(r.amount || 0), 0);
        const totalCount = (allForMobile || []).length;

        if (existingDonor) {
          await supabase
            .from("donors")
            .update({
              total_amount: totalAmount,
              total_donations: totalCount,
              last_donation_date: data.created_at,
            })
            .eq("id", existingDonor.id);
        } else {
          await supabase.from("donors").insert({
            name: data.donor_name,
            mobile,
            email: data.email || "",
            address: data.address || "",
            status: "Active",
            source: "donation_verified",
            total_amount: totalAmount,
            total_donations: totalCount,
            last_donation_date: data.created_at,
          });
        }
      }
    }

    await writeAuditLog(
      supabase,
      adminProfile,
      "UPDATE",
      table,
      id,
      `Updated record in ${table} (${id})`
    );

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireActiveAdmin();
  if ("error" in auth) return auth.error;
  const { supabase, adminProfile } = auth;

  try {
    const { searchParams } = new URL(request.url);
    const table = String(searchParams.get("table") || "");
    const id = String(searchParams.get("id") || "");

    if (!ALLOWED_TABLES.has(table) || !id) {
      return NextResponse.json({ error: "Invalid table or ID." }, { status: 400 });
    }

    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await writeAuditLog(
      supabase,
      adminProfile,
      "DELETE",
      table,
      id,
      `Deleted record from ${table} (${id})`
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
  }
}

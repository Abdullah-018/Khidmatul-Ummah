import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentYearMonth } from "@/lib/membership";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const guardianName = String(body.guardian_name || "").trim();
    const mobile = String(body.mobile || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const profession = String(body.profession || "").trim();
    const monthlyFee = Number(body.monthly_fee || 0);
    const joinedMonth = String(body.joined_month || getCurrentYearMonth()).trim();

    if (!name || !mobile || !Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      return NextResponse.json(
        { error: "সদস্যের নাম, মোবাইল নম্বর এবং মাসিক হাদিয়ার পরিমাণ আবশ্যক।" },
        { status: 400 }
      );
    }

    const memberCode = `KU-MEM-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("members").insert({
        member_code: memberCode,
        name,
        guardian_name: guardianName,
        mobile,
        email,
        address,
        profession,
        monthly_fee: monthlyFee,
        joined_month: joinedMonth,
        status: "Pending",
      });

      if (!error) {
        return NextResponse.json({
          persisted: true,
          member: {
            member_code: memberCode,
            name,
            mobile,
            monthly_fee: monthlyFee,
            joined_month: joinedMonth,
            status: "Pending",
            created_at: nowIso,
          },
        });
      }
    }

    return NextResponse.json({
      persisted: false,
      member: {
        member_code: memberCode,
        name,
        mobile,
        monthly_fee: monthlyFee,
        joined_month: joinedMonth,
        status: "Pending",
        created_at: nowIso,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid member application." }, { status: 400 });
  }
}

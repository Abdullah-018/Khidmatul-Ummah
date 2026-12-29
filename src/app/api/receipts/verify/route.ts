import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const receiptNo = String(searchParams.get("receipt_no") || "").trim();

  if (!receiptNo) {
    return NextResponse.json({ error: "Receipt number is required." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      found: false,
      message: "Live database verification requires Supabase configuration.",
    });
  }

  try {
    const { data, error } = await supabase.rpc("verify_donation_receipt", {
      p_receipt_no: receiptNo,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({ found: true, receipt: data[0] });
  } catch {
    return NextResponse.json({ found: false });
  }
}

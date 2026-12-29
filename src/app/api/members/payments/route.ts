import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const identifier = String(searchParams.get("identifier") || "").trim();

  if (!identifier) {
    return NextResponse.json(
      { error: "Member code or mobile number is required." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      found: false,
      preview: true,
      message: "লাইভ ডাটাবেজ সংযুক্ত থাকলে সদস্যদের মাসিক হিসাব ও ডিউ এখানে দেখা যাবে।",
    });
  }

  try {
    const { data, error } = await supabase.rpc("lookup_member_dues", {
      p_identifier: identifier,
    });

    if (error || !data) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ found: false });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier || "").trim();
    const billingMonth = String(body.billing_month || "").trim();
    const amount = Number(body.amount || 0);
    const paymentMethod = String(body.payment_method || "").trim();
    const accountNumber = String(body.account_number || "").trim();
    const transactionId = String(body.transaction_id || "").trim();

    if (!identifier || !billingMonth || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "সদস্য আইডি/মোবাইল, মাস এবং হাদিয়ার সঠিক পরিমাণ আবশ্যক।" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.rpc("submit_member_hadiya", {
        p_identifier: identifier,
        p_billing_month: billingMonth,
        p_amount: amount,
        p_payment_method: paymentMethod,
        p_account_number: accountNumber,
        p_transaction_id: transactionId,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      if (data && data.ok === false) {
        return NextResponse.json({ error: data.error || "Submission failed." }, { status: 400 });
      }
      if (data?.receipt) {
        return NextResponse.json({ persisted: true, receipt: data.receipt });
      }
    }

    const receiptNo = `KU-HDY-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
    return NextResponse.json({
      persisted: false,
      receipt: {
        receipt_no: receiptNo,
        member_code: identifier,
        masked_name: identifier,
        billing_month: billingMonth,
        amount,
        fund: "সাধারণ ফান্ড",
        payment_method: paymentMethod,
        transaction_id: transactionId,
        status: "Pending",
        paid_at: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid payment submission." }, { status: 400 });
  }
}

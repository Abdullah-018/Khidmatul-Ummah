import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const donorName = String(body.donor_name || "").trim();
    const mobile = String(body.mobile || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const fund = String(body.fund || "সাধারণ ফান্ড").trim();
    const frequency = body.frequency === "monthly" ? "monthly" : "one_time";
    const amount = Number(body.amount || 0);
    const paymentMethod = String(body.payment_method || "").trim();
    const accountNumber = String(body.account_number || "").trim();
    const accountHolder = String(body.account_holder || "").trim();
    const transactionId = String(body.transaction_id || "").trim();
    const projectId = body.project_id ? String(body.project_id) : null;

    if (!donorName || !mobile || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "দাতার নাম, মোবাইল নম্বর এবং সঠিক পরিমাণ আবশ্যক।" },
        { status: 400 }
      );
    }

    const receiptNo = `KU-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("donations")
        .insert({
          receipt_no: receiptNo,
          project_id: projectId,
          donor_name: donorName,
          mobile,
          email,
          address,
          fund,
          frequency,
          amount,
          payment_method: paymentMethod,
          account_number: accountNumber,
          account_holder: accountHolder,
          transaction_id: transactionId,
          status: "Pending",
        })
        .select("receipt_no, fund, frequency, amount, payment_method, status, created_at")
        .single();

      if (!error && data) {
        return NextResponse.json({
          persisted: true,
          receipt: {
            ...data,
            donor_name: donorName,
            mobile,
            transaction_id: transactionId,
          },
        });
      }
    }

    // Graceful non-DB fallback receipt generation (e.g., before Supabase schema is applied)
    return NextResponse.json({
      persisted: false,
      receipt: {
        receipt_no: receiptNo,
        fund,
        frequency,
        amount,
        payment_method: paymentMethod,
        status: "Pending",
        created_at: nowIso,
        donor_name: donorName,
        mobile,
        transaction_id: transactionId,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid donation request." }, { status: 400 });
  }
}

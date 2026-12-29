import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = body.type === "volunteer" ? "volunteer" : "contact";
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const skills = String(body.skills || "").trim();

    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and message are required." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("contact_messages").insert({
        type,
        name,
        mobile,
        email,
        subject,
        message,
        skills,
        status: "new",
      });
      if (!error) {
        return NextResponse.json({ ok: true, persisted: true });
      }
    }

    return NextResponse.json({ ok: true, persisted: false });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

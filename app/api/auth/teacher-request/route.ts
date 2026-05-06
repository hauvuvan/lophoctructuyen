import { NextResponse } from "next/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const { userId, fullName, school, subject, message } = await req.json();
  if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

  const admin = createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Cập nhật role trong profiles thành teacher_pending
  await admin.from("profiles").update({ role: "teacher_pending" }).eq("id", userId);

  // Tạo teacher_request
  const { error } = await admin.from("teacher_requests").insert({
    user_id: userId,
    full_name: fullName,
    school: school || null,
    subject: subject || null,
    message: message || null,
    status: "pending",
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

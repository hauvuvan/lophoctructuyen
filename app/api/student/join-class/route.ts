import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

function classCode(id: string) {
  return id.replace(/-/g, "").substring(0, 6).toUpperCase();
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { code } = await req.json();
  if (!code || typeof code !== "string") {
    return NextResponse.json({ error: "Mã lớp không hợp lệ." }, { status: 400 });
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);

  // Tìm lớp theo mã (scan và so sánh)
  const { data: allClasses } = await admin.from("classes").select("id, name");
  const cls = allClasses?.find((c) => classCode(c.id) === code.toUpperCase());

  if (!cls) return NextResponse.json({ error: "Không tìm thấy lớp với mã này." }, { status: 404 });

  // Kiểm tra đã trong lớp chưa
  const { data: existing } = await admin
    .from("class_students")
    .select("student_id, status")
    .eq("class_id", cls.id)
    .eq("student_id", user.id)
    .single();

  if (existing) {
    if (existing.status === "pending") {
      return NextResponse.json({ error: "Yêu cầu tham gia của bạn đang chờ giáo viên duyệt." }, { status: 409 });
    }
    return NextResponse.json({ error: "Bạn đã trong lớp này rồi." }, { status: 409 });
  }

  const { error } = await admin
    .from("class_students")
    .insert({ class_id: cls.id, student_id: user.id, status: "pending" });

  if (error) return NextResponse.json({ error: "Không thể tham gia lớp." }, { status: 500 });

  return NextResponse.json({ ok: true, className: cls.name });
}

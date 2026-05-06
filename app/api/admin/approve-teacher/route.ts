import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Kiểm tra quyền admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { requestId, action } = await req.json(); // action: "approve" | "reject"

  const admin = createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Lấy thông tin request
  const { data: request } = await admin
    .from("teacher_requests")
    .select("user_id")
    .eq("id", requestId)
    .single();

  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Cập nhật trạng thái request
  await admin.from("teacher_requests")
    .update({ status: action === "approve" ? "approved" : "rejected" })
    .eq("id", requestId);

  if (action === "approve") {
    // Cập nhật role trong profiles
    await admin.from("profiles").update({ role: "teacher" }).eq("id", request.user_id);
    // Cập nhật user_metadata trong auth
    await admin.auth.admin.updateUserById(request.user_id, {
      user_metadata: { role: "teacher" },
    });
  } else {
    // Rejected: đặt lại role thành student (hoặc giữ teacher_pending)
    await admin.from("profiles").update({ role: "student" }).eq("id", request.user_id);
    await admin.auth.admin.updateUserById(request.user_id, {
      user_metadata: { role: "student" },
    });
  }

  return NextResponse.json({ ok: true });
}

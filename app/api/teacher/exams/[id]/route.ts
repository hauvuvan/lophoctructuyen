import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (user.user_metadata?.role !== "teacher") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Verify teacher owns this exam
  const { data: exam } = await supabase.from("exams").select("id").eq("id", id).eq("teacher_id", user.id).single();
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return NextResponse.json({ error: "Server config error" }, { status: 500 });

  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);

  // Cascade delete: submission_answers → submissions → quiz_sessions → exam
  const { data: sessions } = await admin.from("quiz_sessions").select("id").eq("exam_id", id);
  const sessionIds = sessions?.map((s) => s.id) ?? [];

  if (sessionIds.length > 0) {
    const { data: subs } = await admin.from("submissions").select("id").in("quiz_session_id", sessionIds);
    const subIds = subs?.map((s) => s.id) ?? [];
    if (subIds.length > 0) {
      await admin.from("submission_answers").delete().in("submission_id", subIds);
      await admin.from("submissions").delete().in("id", subIds);
    }
    await admin.from("quiz_sessions").delete().in("id", sessionIds);
  }

  // Also delete submissions linked directly via exam_id (if any)
  const { data: directSubs } = await admin.from("submissions").select("id").eq("exam_id", id);
  const directSubIds = directSubs?.map((s) => s.id) ?? [];
  if (directSubIds.length > 0) {
    await admin.from("submission_answers").delete().in("submission_id", directSubIds);
    await admin.from("submissions").delete().in("id", directSubIds);
  }

  const { error } = await admin.from("exams").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}

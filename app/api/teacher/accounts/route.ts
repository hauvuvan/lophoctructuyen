import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

async function assertTeacher() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.role !== "teacher") return null;
  return user;
}

// GET /api/teacher/accounts — danh sách tất cả tài khoản
export async function GET() {
  const teacher = await assertTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const admin = createAdminClient();

  // Lấy danh sách auth users (có email)
  const { data: { users }, error: authErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (authErr) return NextResponse.json({ error: authErr.message }, { status: 500 });

  // Lấy profiles
  const { data: profiles } = await admin.from("profiles").select("id, name, role, created_at");

  // Lấy class_students để biết ai đang trong lớp nào
  const { data: classStudents } = await admin
    .from("class_students")
    .select("student_id, status, class_id");

  const profileMap = new Map((profiles ?? []).map((p: { id: string; name: string; role: string; created_at: string }) => [p.id, p]));
  const classMap = new Map<string, { count: number; hasApproved: boolean }>();
  for (const cs of classStudents ?? []) {
    const prev = classMap.get(cs.student_id) ?? { count: 0, hasApproved: false };
    classMap.set(cs.student_id, {
      count: prev.count + 1,
      hasApproved: prev.hasApproved || cs.status === "approved",
    });
  }

  const now = Date.now();
  const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

  const accounts = users.map((u) => {
    const profile = profileMap.get(u.id);
    const classInfo = classMap.get(u.id) ?? { count: 0, hasApproved: false };
    const createdAt = profile?.created_at ?? u.created_at;
    const ageMs = now - new Date(createdAt).getTime();
    const isOldAndOrphan = ageMs > THREE_DAYS_MS && classInfo.count === 0 && profile?.role === "student";

    return {
      id: u.id,
      email: u.email ?? "",
      name: profile?.name ?? u.user_metadata?.name ?? "",
      role: profile?.role ?? u.user_metadata?.role ?? "student",
      created_at: createdAt,
      classCount: classInfo.count,
      hasApprovedClass: classInfo.hasApproved,
      pendingDelete: isOldAndOrphan,
    };
  });

  return NextResponse.json({ accounts });
}

// POST /api/teacher/accounts/cleanup — xoá tự động tài khoản cũ không có lớp
export async function POST(req: Request) {
  const teacher = await assertTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const days: number = typeof body.days === "number" && body.days > 0 ? body.days : 3;

  const admin = createAdminClient();
  const { data: { users } } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const { data: profiles } = await admin.from("profiles").select("id, role, created_at");
  const { data: classStudents } = await admin.from("class_students").select("student_id");

  const enrolledIds = new Set((classStudents ?? []).map((cs: { student_id: string }) => cs.student_id));
  const profileMap = new Map((profiles ?? []).map((p: { id: string; role: string; created_at: string }) => [p.id, p]));

  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const toDelete = users.filter((u) => {
    const p = profileMap.get(u.id);
    if (!p || p.role !== "student") return false;
    if (enrolledIds.has(u.id)) return false;
    return new Date(p.created_at).getTime() < cutoff;
  });

  const deleted: string[] = [];
  for (const u of toDelete) {
    const { error } = await admin.auth.admin.deleteUser(u.id);
    if (!error) deleted.push(u.id);
  }

  return NextResponse.json({ deleted: deleted.length, ids: deleted });
}

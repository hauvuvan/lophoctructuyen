import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import JoinClassForm from "./JoinClassForm";

export default async function StudentDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 4 query phẳng, không join, không RLS chặn
  const [
    { data: profile },
    { data: exams },
    { data: submissions },
    { data: myEnrollments },
  ] = await Promise.all([
    supabase.from("profiles").select("name").eq("id", user.id).single(),
    supabase.from("exams").select("id, title, subject, time_limit_minutes, teacher_id, is_public, questions(count)").eq("is_active", true),
    supabase.from("submissions").select("id, exam_id, score, submitted_at").eq("student_id", user.id),
    admin.from("class_students").select("class_id, status").eq("student_id", user.id),
  ]);

  const submittedMap = new Map(submissions?.map((s) => [s.exam_id, s]) ?? []);
  const firstName = profile?.name?.split(" ").pop() ?? "";

  // Lấy thông tin lớp & giáo viên bằng admin (bỏ qua RLS hoàn toàn)
  const classIds = (myEnrollments ?? []).map(e => e.class_id).filter(Boolean);
  let myClasses: { id: string; name: string; teacherId: string; teacherName: string; status: string }[] = [];

  if (classIds.length > 0) {
    const { data: classesData } = await admin
      .from("classes")
      .select("id, name, teacher_id")
      .in("id", classIds);

    const teacherIds = [...new Set((classesData ?? []).map(c => c.teacher_id).filter(Boolean))];
    const { data: teacherProfiles } = teacherIds.length > 0
      ? await admin.from("profiles").select("id, name").in("id", teacherIds)
      : { data: [] };

    const teacherMap = new Map((teacherProfiles ?? []).map(p => [p.id, p.name]));
    const statusMap = new Map((myEnrollments ?? []).map(e => [e.class_id, e.status]));

    myClasses = (classesData ?? []).map(c => ({
      id: c.id,
      name: c.name,
      teacherId: c.teacher_id,
      teacherName: teacherMap.get(c.teacher_id) ?? "Giáo viên",
      status: statusMap.get(c.id) ?? "pending",
    }));
  }

  // Chỉ hiển thị bài kiểm tra CÔNG KHAI ở dashboard chính
  const publicExams = (exams ?? []).filter(exam => exam.is_public);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[32px] font-[600] text-[#1c1c1c] mb-1"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
          Xin chào, {firstName}
        </h1>
        <p className="text-[14px] text-[#6e6e6e]">Chào mừng bạn trở lại hệ thống</p>
      </div>

      <JoinClassForm />

      {/* Lớp học của bạn */}
      <div className="mb-10">
        <h2 className="text-[18px] font-[600] text-[#1c1c1c] mb-4" style={{ fontFamily: "var(--font-bricolage)" }}>
          Lớp học của bạn
        </h2>
        
        {myClasses.length === 0 ? (
          <div className="bg-[#fafafa] rounded-[16px] border border-[#ecebe8] p-8 text-center">
            <p className="text-[14px] text-[#6e6e6e]">Bạn chưa tham gia lớp học nào.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClasses.map((cls) => (
              <div key={cls.id} className="relative">
                {cls.status === "approved" ? (
                  <Link href={`/class/${cls.id}`}
                    className="block bg-white rounded-[20px] p-5 border border-[#ecebe8] hover:border-[#d4d4d4] hover:shadow-md transition-all group"
                    style={{ boxShadow: "var(--shadow-card)" }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[16px] font-[600] text-[#1c1c1c] group-hover:text-[#ff4000] transition-colors" style={{ fontFamily: "var(--font-bricolage)" }}>
                          {cls.name}
                        </h3>
                        <p className="text-[13px] text-[#6e6e6e] mt-1">Giáo viên: {cls.teacherName}</p>
                      </div>
                      <Badge variant="success">Thành viên</Badge>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[#f1f1f1] flex items-center justify-between text-[13px]">
                      <span className="text-[#6e6e6e]">Xem đề thi & bài kiểm tra</span>
                      <span className="text-[#1c1c1c] font-[600]">→</span>
                    </div>
                  </Link>
                ) : (
                  <div className="bg-white rounded-[20px] p-5 border border-[#ecebe8] opacity-80"
                    style={{ boxShadow: "var(--shadow-card)" }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[16px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
                          {cls.name}
                        </h3>
                        <p className="text-[13px] text-[#6e6e6e] mt-1">Giáo viên: {cls.teacherName}</p>
                      </div>
                      <Badge variant="default" className="bg-[#fff8e6] text-[#b38000] border-[#ffe082]">Chờ duyệt</Badge>
                    </div>
                    <p className="text-[12px] text-[#b38000] mt-3">Đang chờ giáo viên duyệt yêu cầu tham gia.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[18px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
          Đề thi chung
        </h2>
      </div>

      {publicExams.length === 0 ? (
        <div className="text-center py-16 text-[#6e6e6e] text-[14px]">Hiện chưa có đề thi công khai nào.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {publicExams.map((exam) => {
            const sub = submittedMap.get(exam.id);
            const qCount = (exam.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
            return (
              <div key={exam.id} className="bg-white rounded-[24px] p-6 flex flex-col gap-4"
                style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider mb-1">
                      {exam.subject}
                    </p>
                    <h2 className="text-[16px] font-[600] text-[#1c1c1c] leading-tight"
                      style={{ fontFamily: "var(--font-bricolage)" }}>
                      {exam.title}
                    </h2>
                  </div>
                  {sub && <Badge variant="success">Đã nộp</Badge>}
                </div>

                <div className="flex gap-3 text-[13px] text-[#6e6e6e]">
                  <span>{qCount} câu</span>
                  <span>·</span>
                  <span>{exam.time_limit_minutes} phút</span>
                </div>

                {sub ? (
                  <div className="flex items-center justify-between">
                    <div className="text-[14px]">
                      <span className="font-[600] text-[#1c1c1c]">{sub.score?.toFixed(2)}/10</span>
                    </div>
                    <Link href={`/results/${sub.id}`}
                      className="text-[13px] font-[600] text-[#ff4000] hover:underline">
                      Xem kết quả
                    </Link>
                  </div>
                ) : (
                  <Link href={`/exam/${exam.id}`}
                    className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[14px] font-[600] rounded-full px-5 py-2.5 hover:bg-black transition-colors text-center">
                    Bắt đầu thi
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

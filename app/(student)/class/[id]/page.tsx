import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";

export default async function StudentClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Kiểm tra học sinh có trong lớp này không (và đã được approved)
  const { data: enrollment } = await admin
    .from("class_students")
    .select("status")
    .eq("class_id", id)
    .eq("student_id", user.id)
    .single();

  if (!enrollment) redirect("/dashboard");

  // Lấy thông tin lớp
  const { data: cls } = await admin
    .from("classes")
    .select("id, name, description, teacher_id")
    .eq("id", id)
    .single();

  if (!cls) redirect("/dashboard");

  // Lấy tên giáo viên
  const { data: teacher } = await admin
    .from("profiles")
    .select("name")
    .eq("id", cls.teacher_id)
    .single();

  // Lấy các bài kiểm tra (quiz_sessions) của lớp này
  const { data: sessions } = await admin
    .from("quiz_sessions")
    .select("id, title, status, open_at, close_at, exams(id, title, subject, time_limit_minutes, is_public, questions(count))")
    .eq("class_id", id)
    .order("created_at", { ascending: false });

  // Lấy các bài đã nộp của học sinh
  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, exam_id, score, submitted_at")
    .eq("student_id", user.id);

  const submittedMap = new Map(submissions?.map(s => [s.exam_id, s]) ?? []);

  const now = new Date();
  function isOpen(s: { status: string; open_at: string | null; close_at: string | null }) {
    if (s.status === "closed") return false;
    if (s.open_at && new Date(s.open_at) > now) return false;
    if (s.close_at && new Date(s.close_at) < now) return false;
    return true;
  }

  const isPending = enrollment.status === "pending";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-5">
        <Link href="/dashboard" className="text-[13px] text-[#6e6e6e] hover:text-[#1c1c1c]">← Trang chủ</Link>
      </div>

      {/* Header lớp */}
      <div className="bg-white rounded-[24px] p-6 mb-6 border border-[#ecebe8]" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[28px] font-[600] text-[#1c1c1c]"
              style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
              {cls.name}
            </h1>
            {cls.description && <p className="text-[14px] text-[#6e6e6e] mt-1">{cls.description}</p>}
            <p className="text-[13px] text-[#6e6e6e] mt-2">Giáo viên: <span className="font-[500] text-[#1c1c1c]">{teacher?.name ?? "—"}</span></p>
          </div>
          {enrollment.status === "pending" ? (
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-[#fff8e6] text-[#b38000] border border-[#ffe082]">
              Chờ duyệt
            </span>
          ) : (
            <Badge variant="success">Thành viên</Badge>
          )}
        </div>
      </div>

      {isPending ? (
        <div className="bg-[#fff8e6] border border-[#ffe082] rounded-[16px] p-8 text-center">
          <p className="text-[15px] font-[500] text-[#b38000] mb-1">Yêu cầu tham gia đang chờ duyệt</p>
          <p className="text-[13px] text-[#6e6e6e]">Giáo viên cần duyệt yêu cầu của bạn trước khi bạn có thể xem nội dung lớp học.</p>
        </div>
      ) : (
        <>
          {/* Danh sách bài kiểm tra */}
          <h2 className="text-[18px] font-[600] text-[#1c1c1c] mb-4" style={{ fontFamily: "var(--font-bricolage)" }}>
            Đề thi & Bài kiểm tra của lớp
          </h2>

          {(!sessions || sessions.length === 0) ? (
            <div className="bg-[#fafafa] rounded-[16px] border border-[#ecebe8] p-12 text-center">
              <p className="text-[14px] text-[#6e6e6e]">Chưa có đề thi nào được giao cho lớp này.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sessions.map(session => {
                const exam = session.exams as unknown as {
                  id: string; title: string; subject: string;
                  time_limit_minutes: number; questions: { count: number }[];
                } | null;
                if (!exam) return null;

                const open = isOpen(session);
                const sub = submittedMap.get(exam.id);
                const qCount = exam.questions?.[0]?.count ?? 0;

                let timeInfo = "";
                if (session.open_at && new Date(session.open_at) > now) {
                  timeInfo = `Mở lúc: ${new Date(session.open_at).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`;
                } else if (session.close_at) {
                  timeInfo = `Đóng lúc: ${new Date(session.close_at).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`;
                }

                return (
                  <div key={session.id} className="bg-white rounded-[20px] p-5 border border-[#ecebe8]"
                    style={{ boxShadow: "var(--shadow-card)" }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider">{exam.subject}</p>
                          <Badge variant={open ? "success" : "default"} className={!open && session.status !== "closed" ? "bg-[#fff8e6] text-[#b38000] border-[#ffe082]" : ""}>
                            {open ? "Đang mở" : session.open_at && new Date(session.open_at) > now ? "Chờ mở" : "Đã đóng"}
                          </Badge>
                          {sub && <Badge variant="success">Đã nộp</Badge>}
                        </div>
                        <h3 className="text-[16px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
                          {session.title}
                        </h3>
                        <div className="flex gap-3 text-[12px] text-[#6e6e6e] mt-1">
                          <span>{qCount} câu</span>
                          <span>·</span>
                          <span>{exam.time_limit_minutes} phút</span>
                          {timeInfo && <><span>·</span><span>{timeInfo}</span></>}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {sub ? (
                          <div className="text-right">
                            <p className={`text-[15px] font-[600] ${(sub.score ?? 0) >= 5 ? "text-[#2e7d32]" : "text-[#c62828]"}`}>
                              {sub.score?.toFixed(2)}/10
                            </p>
                            <Link href={`/results/${sub.id}`} className="text-[12px] text-[#ff4000] hover:underline">
                              Xem kết quả
                            </Link>
                          </div>
                        ) : open ? (
                          <Link href={`/exam/${exam.id}?session=${session.id}`}
                            className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-5 py-2 hover:bg-black transition-colors">
                            Làm bài
                          </Link>
                        ) : (
                          <span className="text-[13px] text-[#6e6e6e]">Chưa mở</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

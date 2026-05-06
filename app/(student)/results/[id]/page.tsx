import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import type { Question } from "@/lib/types";

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = user.user_metadata?.role as string | undefined;
  const isTeacher = role === "teacher";

  const { data: submission } = await supabase
    .from("submissions")
    .select("*, exams(title, subject, time_limit_minutes, solution_pdf_file_id, questions(id, order_num, type, answer_key))")
    .eq("id", id)
    .single();

  if (!submission || (!isTeacher && submission.student_id !== user.id)) redirect("/dashboard");

  const [{ data: saRows }, rankData] = await Promise.all([
    supabase
      .from("submission_answers")
      .select("question_id, answer, points_earned")
      .eq("submission_id", id),
    // Lấy xếp hạng nếu bài thuộc một quiz_session
    submission.quiz_session_id
      ? createAdmin(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!
        )
          .from("submissions")
          .select("id, score, student_id")
          .eq("quiz_session_id", submission.quiz_session_id)
      : Promise.resolve({ data: null }),
  ]);

  const answerMap = new Map(saRows?.map((r) => [r.question_id, r]) ?? []);
  const exam = submission.exams as { title: string; subject: string; solution_pdf_file_id?: string; questions: Question[] };
  const questions = [...(exam.questions ?? [])].sort((a, b) => a.order_num - b.order_num);

  const timeM = Math.floor(submission.time_spent_seconds / 60);
  const timeS = submission.time_spent_seconds % 60;

  // Tính xếp hạng
  let rank: number | null = null;
  let totalInSession: number | null = null;
  if (rankData.data && rankData.data.length > 0) {
    const sorted = [...rankData.data].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const pos = sorted.findIndex((s) => s.id === id);
    rank = pos >= 0 ? pos + 1 : null;
    totalInSession = sorted.length;
  }

  const backHref = isTeacher ? `/teacher/sessions` : "/dashboard";
  const backLabel = isTeacher ? "← Bài kiểm tra" : "← Về trang chủ";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href={backHref} className="text-[13px] text-[#6e6e6e] hover:text-[#1c1c1c]">{backLabel}</Link>
      </div>

      {/* Score card */}
      <div className="bg-white rounded-[30px] p-8 mb-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <p className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider mb-1">{exam.subject}</p>
        <h1 className="text-[24px] font-[600] text-[#1c1c1c] mb-6"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>{exam.title}</h1>

        <div className="flex items-center gap-4 sm:gap-8 flex-wrap">
          <div className="text-center">
            <p className="text-[48px] font-[600] text-[#1c1c1c]"
              style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.03em" }}>
              {submission.score?.toFixed(2)}
            </p>
            <p className="text-[13px] text-[#6e6e6e]">Điểm / 10</p>
          </div>
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="text-center p-4 bg-[#f1f1f1] rounded-[16px]">
              <p className="text-[20px] font-[600] text-[#1c1c1c]">{questions.length}</p>
              <p className="text-[12px] text-[#6e6e6e] mt-0.5">Tổng câu</p>
            </div>
            <div className="text-center p-4 bg-[#f1f1f1] rounded-[16px]">
              <p className="text-[20px] font-[600] text-[#1c1c1c]">
                {String(timeM).padStart(2, "0")}:{String(timeS).padStart(2, "0")}
              </p>
              <p className="text-[12px] text-[#6e6e6e] mt-0.5">Thời gian</p>
            </div>
            {rank !== null && totalInSession !== null && (
              <div className="text-center p-4 bg-[#fff8e6] border border-[#ffe082] rounded-[16px]">
                <p className="text-[20px] font-[600] text-[#1c1c1c]">
                  {rank}<span className="text-[14px] text-[#6e6e6e]">/{totalInSession}</span>
                </p>
                <p className="text-[12px] text-[#b38000] mt-0.5">Xếp hạng</p>
              </div>
            )}
          </div>
        </div>

        {exam.solution_pdf_file_id && (
          <a
            href={`https://drive.google.com/file/d/${exam.solution_pdf_file_id}/view`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-[13px] font-[600] text-[#ff4000] hover:underline">
            Xem lời giải chi tiết →
          </a>
        )}
      </div>

      {/* Detail table */}
      <div className="bg-white rounded-[30px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <h2 className="text-[18px] font-[600] text-[#1c1c1c] mb-4"
          style={{ fontFamily: "var(--font-bricolage)" }}>Chi tiết từng câu</h2>

        <div className="flex flex-col gap-3">
          {questions.map((q) => {
            const sa = answerMap.get(q.id);
            const pts = sa?.points_earned ?? 0;
            const studentAns = sa?.answer ?? null;

            return (
              <div key={q.id} className="border border-[#ecebe8] rounded-[12px] p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-[600] text-[#1c1c1c]">Câu {q.order_num}</span>
                    <Badge variant={q.type === "mc" ? "default" : q.type === "true_false" ? "warning" : "default"}>
                      {q.type === "mc" ? "MC" : q.type === "true_false" ? "Đúng/Sai" : "Điền số"}
                    </Badge>
                  </div>
                  <span className={`text-[13px] font-[600] ${pts > 0 ? "text-[#2e7d32]" : "text-[#c62828]"}`}>
                    +{pts.toFixed(2)} điểm
                  </span>
                </div>

                {q.type === "mc" && (
                  <div className="flex gap-4 text-[13px]">
                    <span className="text-[#6e6e6e]">Bạn chọn: <strong className={studentAns === q.answer_key ? "text-[#2e7d32]" : "text-[#c62828]"}>{studentAns ?? "—"}</strong></span>
                    <span className="text-[#6e6e6e]">Đáp án đúng: <strong className="text-[#2e7d32]">{q.answer_key}</strong></span>
                  </div>
                )}

                {q.type === "fill_number" && (
                  <div className="flex gap-4 text-[13px]">
                    <span className="text-[#6e6e6e]">Bạn điền: <strong className={pts > 0 ? "text-[#2e7d32]" : "text-[#c62828]"}>{studentAns ?? "—"}</strong></span>
                    <span className="text-[#6e6e6e]">Đáp án đúng: <strong className="text-[#2e7d32]">{q.answer_key}</strong></span>
                  </div>
                )}

                {q.type === "true_false" && (() => {
                  let correct: boolean[] = [];
                  let student: (boolean | null)[] = [null, null, null, null];
                  try { correct = JSON.parse(q.answer_key); } catch {}
                  try { if (studentAns) student = JSON.parse(studentAns); } catch {}
                  return (
                    <div className="grid grid-cols-4 gap-2 mt-1">
                      {["a", "b", "c", "d"].map((label, i) => {
                        const isRight = student[i] === correct[i];
                        const notAnswered = student[i] === null;
                        return (
                          <div key={label} className={`text-center p-2 rounded-[8px] text-[12px] ${
                            notAnswered ? "bg-[#f1f1f1]" : isRight ? "bg-[#e8f5e9]" : "bg-[#ffecea]"
                          }`}>
                            <p className="font-[600] text-[#6e6e6e] mb-0.5">{label})</p>
                            <p className="font-[600]">{notAnswered ? "—" : student[i] ? "Đúng" : "Sai"}</p>
                            <p className="text-[10px] text-[#6e6e6e]">✓ {correct[i] ? "Đúng" : "Sai"}</p>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

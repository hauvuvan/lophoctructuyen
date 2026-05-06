import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import DeleteExamButton from "./DeleteExamButton";
import ToggleExamButton from "./ToggleExamButton";

export default async function TeacherExams() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: exams } = await supabase
    .from("exams")
    .select("id, title, subject, time_limit_minutes, is_active, created_at, questions(count)")
    .eq("teacher_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[28px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Đề thi</h1>
        <Link href="/teacher/exams/new"
          className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-black transition-colors">
          + Tạo đề mới
        </Link>
      </div>

      <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
        {(!exams || exams.length === 0) ? (
          <div className="p-12 text-center text-[#6e6e6e] text-[14px]">
            Chưa có đề thi nào.{" "}
            <Link href="/teacher/exams/new" className="text-[#ff4000] font-[600] hover:underline">Tạo ngay</Link>
          </div>
        ) : (
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b border-[#ecebe8]">
                {["Tên đề", "Môn", "Số câu", "Thời gian", "Trạng thái", ""].map((h) => (
                  <th key={h} className="text-left py-3 px-5 text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => {
                const qCount = (exam.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
                return (
                  <tr key={exam.id} className="border-b border-[#f1f1f1] last:border-0 hover:bg-[#fafafa]">
                    <td className="py-3 px-5 font-[600] text-[#1c1c1c] max-w-[200px]">
                      <p className="truncate">{exam.title}</p>
                    </td>
                    <td className="py-3 px-5 text-[#6e6e6e]">{exam.subject || "—"}</td>
                    <td className="py-3 px-5 text-[#6e6e6e]">{qCount}</td>
                    <td className="py-3 px-5 text-[#6e6e6e]">{exam.time_limit_minutes} phút</td>
                    <td className="py-3 px-5">
                      <Badge variant={exam.is_active ? "success" : "default"}>
                        {exam.is_active ? "Đang mở" : "Đóng"}
                      </Badge>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <Link href={`/teacher/exams/${exam.id}/edit`}
                          className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c]">Sửa</Link>
                        <ToggleExamButton id={exam.id} isActive={exam.is_active} />
                        <DeleteExamButton id={exam.id} title={exam.title} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

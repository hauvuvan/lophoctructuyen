import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function TeacherDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ count: examCount }, { count: sessionCount }, { data: myExams }] = await Promise.all([
    supabase.from("exams").select("*", { count: "exact", head: true }).eq("teacher_id", user!.id),
    supabase.from("quiz_sessions").select("*", { count: "exact", head: true }).eq("teacher_id", user!.id),
    supabase.from("exams").select("id").eq("teacher_id", user!.id),
  ]);

  const examIds = myExams?.map((e) => e.id) ?? [];
  const { data: submissions } = examIds.length > 0
    ? await supabase.from("submissions").select("score").in("exam_id", examIds)
    : { data: [] };

  const avgScore = submissions && submissions.length > 0
    ? (submissions.reduce((a, s) => a + (s.score ?? 0), 0) / submissions.length).toFixed(2)
    : "—";

  const stats = [
    { label: "Đề thi", value: examCount ?? 0, href: "/teacher/exams" },
    { label: "Bài kiểm tra", value: sessionCount ?? 0, href: "/teacher/sessions" },
    { label: "Lượt nộp bài", value: submissions?.length ?? 0, href: "/teacher/sessions" },
    { label: "Điểm TB", value: avgScore, href: "#" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[28px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
          Tổng quan
        </h1>
        <div className="flex gap-2">
          <Link href="/teacher/exams/new"
            className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-black transition-colors">
            + Tạo đề thi
          </Link>
          <Link href="/teacher/sessions/new"
            className="inline-flex items-center justify-center border border-[#1c1c1c] text-[#1c1c1c] text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-[#f1f1f1] transition-colors">
            + Bài kiểm tra
          </Link>
        </div>
      </div>

      {/* Stats — flat divider style, no individual cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white mb-8">
        {stats.map((s, i) => (
          <Link key={s.label} href={s.href}
            className={`p-5 hover:bg-[#fafafa] transition-colors ${i < stats.length - 1 ? "border-r border-[#ecebe8]" : ""} ${i >= 2 ? "border-t sm:border-t-0 border-[#ecebe8]" : ""}`}>
            <p className="text-[32px] font-[600] text-[#1c1c1c] leading-none mb-1.5"
              style={{ fontFamily: "var(--font-bricolage)" }}>{s.value}</p>
            <p className="text-[12px] text-[#6e6e6e] font-[500]">{s.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

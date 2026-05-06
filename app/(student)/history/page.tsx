import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, score, time_spent_seconds, submitted_at, exams(title, subject)")
    .eq("student_id", user.id)
    .order("submitted_at", { ascending: false });

  return (
    <div>
      <h1 className="text-[32px] font-[600] text-[#1c1c1c] mb-6"
        style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
        Lịch sử làm bài
      </h1>

      {(!submissions || submissions.length === 0) ? (
        <div className="text-center py-20 text-[#6e6e6e] text-[14px]">Chưa có bài thi nào.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {submissions.map((sub) => {
            const exam = sub.exams as unknown as { title: string; subject: string } | null;
            const timeM = Math.floor(sub.time_spent_seconds / 60);
            const timeS = sub.time_spent_seconds % 60;
            const date = new Date(sub.submitted_at).toLocaleDateString("vi-VN", {
              day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
            });
            return (
              <div key={sub.id} className="bg-white rounded-[20px] p-5 flex items-center gap-4"
                style={{ boxShadow: "var(--shadow-card)" }}>
                <div className="w-16 h-16 rounded-[14px] bg-[#f1f1f1] flex items-center justify-center shrink-0">
                  <span className="text-[20px] font-[600] text-[#1c1c1c]"
                    style={{ fontFamily: "var(--font-bricolage)" }}>
                    {sub.score?.toFixed(1)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-[600] text-[#1c1c1c] truncate">{exam?.title ?? "—"}</p>
                  <p className="text-[12px] text-[#6e6e6e] mt-0.5">
                    {exam?.subject} · {String(timeM).padStart(2, "0")}:{String(timeS).padStart(2, "0")} · {date}
                  </p>
                </div>
                <Link href={`/results/${sub.id}`}
                  className="text-[13px] font-[600] text-[#ff4000] hover:underline shrink-0">
                  Xem lại
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

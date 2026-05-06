import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Badge from "@/components/ui/Badge";

function getEffectiveStatus(s: { status: string; open_at: string | null; close_at: string | null }) {
  const now = new Date();
  if (s.status === "closed") return "closed";
  if (s.open_at && new Date(s.open_at) > now) return "scheduled";
  if (s.close_at && new Date(s.close_at) < now) return "closed";
  return "active";
}

function formatShort(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  });
}

export default async function TeacherSessions() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: sessions } = await supabase
    .from("quiz_sessions")
    .select("id, title, status, open_at, close_at, created_at, exams(title, subject), classes(name), submissions(count)")
    .eq("teacher_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[28px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Bài kiểm tra</h1>
        <Link href="/teacher/sessions/new"
          className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-black transition-colors">
          + Tạo mới
        </Link>
      </div>

      {(!sessions || sessions.length === 0) ? (
        <div className="text-center py-20 text-[#6e6e6e] text-[14px]">Chưa có bài kiểm tra nào.</div>
      ) : (
        <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
          {sessions.map((s, i) => {
            const exam = s.exams as unknown as { title: string; subject: string } | null;
            const cls = s.classes as unknown as { name: string } | null;
            const subCount = (s.submissions as unknown as { count: number }[])?.[0]?.count ?? 0;
            const effective = getEffectiveStatus(s);
            const statusLabel = effective === "active" ? "Đang mở" : effective === "scheduled" ? "Chờ mở" : "Đã đóng";
            const statusVariant = effective === "active" ? "success" : "default";

            return (
              <div key={s.id}
                className={`flex items-center gap-4 px-5 py-4 hover:bg-[#fafafa] transition-colors ${i > 0 ? "border-t border-[#f1f1f1]" : ""}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-[14px] font-[600] text-[#1c1c1c] truncate">{s.title}</p>
                    <Badge variant={statusVariant} className={effective === "scheduled" ? "bg-[#fff8e6] text-[#b38000] border-[#ffe082]" : ""}>
                      {statusLabel}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-[#6e6e6e]">
                    {exam?.subject} · {exam?.title} · {cls ? `Lớp ${cls.name}` : "Mở cho tất cả"} · {subCount} lượt nộp
                    {s.open_at && <span> · Mở: {formatShort(s.open_at)}</span>}
                    {s.close_at && <span> · Đóng: {formatShort(s.close_at)}</span>}
                  </p>
                </div>
                <Link href={`/teacher/sessions/${s.id}`}
                  className="text-[13px] font-[600] text-[#1c1c1c] hover:text-[#ff4000] shrink-0 transition-colors">
                  Chi tiết →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

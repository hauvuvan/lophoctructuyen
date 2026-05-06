import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ToggleSessionButton from "./ToggleSessionButton";

function formatDateVN(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function getEffectiveStatus(session: { status: string; open_at: string | null; close_at: string | null }) {
  const now = new Date();
  if (session.status === "closed") return "closed";
  if (session.open_at && new Date(session.open_at) > now) return "scheduled";
  if (session.close_at && new Date(session.close_at) < now) return "closed";
  return "active";
}

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: session } = await supabase
    .from("quiz_sessions")
    .select("*, exams(title, subject, time_limit_minutes), classes(name)")
    .eq("id", id)
    .eq("teacher_id", user!.id)
    .single();

  if (!session) redirect("/teacher/sessions");

  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, score, time_spent_seconds, submitted_at, profiles!student_id(name)")
    .eq("quiz_session_id", id)
    .order("submitted_at", { ascending: false });

  const exam = session.exams as unknown as { title: string; subject: string; time_limit_minutes: number } | null;
  const cls = session.classes as unknown as { name: string } | null;
  const avgScore = submissions && submissions.length > 0
    ? (submissions.reduce((a, s) => a + (s.score ?? 0), 0) / submissions.length).toFixed(2)
    : "—";

  const effectiveStatus = getEffectiveStatus(session);
  const statusLabel = effectiveStatus === "active" ? "Đang mở" : effectiveStatus === "scheduled" ? "Chờ mở" : "Đã đóng";
  const statusVariant = effectiveStatus === "active" ? "success" : "default";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-5">
        <Link href="/teacher/sessions" className="text-[13px] text-[#6e6e6e] hover:text-[#1c1c1c]">
          ← Bài kiểm tra
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-1">
        <div>
          <h1 className="text-[24px] font-[600] text-[#1c1c1c]"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
            {session.title}
          </h1>
          <p className="text-[13px] text-[#6e6e6e] mt-0.5">
            {exam?.subject} · {exam?.title} · {cls ? `Lớp ${cls.name}` : "Mở cho tất cả"}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <Badge variant={statusVariant} className={effectiveStatus === "scheduled" ? "bg-[#fff8e6] text-[#b38000] border-[#ffe082]" : ""}>
            {statusLabel}
          </Badge>
          <ToggleSessionButton id={session.id} status={session.status} />
        </div>
      </div>

      {/* Lịch trình */}
      {(session.open_at || session.close_at) && (
        <div className="bg-white border border-[#ecebe8] rounded-[16px] p-4 mt-5 mb-2">
          <h3 className="text-[13px] font-[600] text-[#1c1c1c] mb-2">Lịch trình</h3>
          <div className="flex gap-6 text-[13px] text-[#6e6e6e]">
            {session.open_at && (
              <div className="flex items-center gap-1.5">
                <span className="text-[16px]">🟢</span>
                <span>Mở: {formatDateVN(session.open_at)}</span>
              </div>
            )}
            {session.close_at && (
              <div className="flex items-center gap-1.5">
                <span className="text-[16px]">🔴</span>
                <span>Đóng: {formatDateVN(session.close_at)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white mt-5 mb-6">
        {[
          { value: submissions?.length ?? 0, label: "Lượt nộp" },
          { value: avgScore, label: "Điểm TB" },
          { value: exam?.time_limit_minutes ?? "—", label: "Phút thi" },
        ].map((s, i) => (
          <div key={s.label}
            className={`px-5 py-4 ${i > 0 ? "border-l border-[#ecebe8]" : ""}`}>
            <p className="text-[24px] font-[600] text-[#1c1c1c] leading-none mb-1"
              style={{ fontFamily: "var(--font-bricolage)" }}>{s.value}</p>
            <p className="text-[12px] text-[#6e6e6e]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Phân phối điểm */}
      {submissions && submissions.length > 0 && (() => {
        const bands = [
          { label: "9 – 10", min: 9, max: 10, color: "bg-[#2e7d32]" },
          { label: "7 – 8.9", min: 7, max: 9, color: "bg-[#558b2f]" },
          { label: "5 – 6.9", min: 5, max: 7, color: "bg-[#f9a825]" },
          { label: "< 5", min: 0, max: 5, color: "bg-[#c62828]" },
        ];
        const total = submissions.length;
        const counts = bands.map(b => ({
          ...b,
          count: submissions.filter(s => (s.score ?? 0) >= b.min && (b.max === 10 ? (s.score ?? 0) <= 10 : (s.score ?? 0) < b.max)).length,
        }));
        return (
          <div className="bg-white border border-[#ecebe8] rounded-[16px] p-5 mb-6">
            <h3 className="text-[13px] font-[600] text-[#1c1c1c] mb-4">Phân phối điểm</h3>
            <div className="flex flex-col gap-2.5">
              {counts.map(b => (
                <div key={b.label} className="flex items-center gap-3">
                  <span className="text-[12px] text-[#6e6e6e] w-14 shrink-0">{b.label}</span>
                  <div className="flex-1 bg-[#f1f1f1] rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.color} transition-all`}
                      style={{ width: total > 0 ? `${(b.count / total) * 100}%` : "0%" }}
                    />
                  </div>
                  <span className="text-[12px] font-[600] text-[#1c1c1c] w-6 text-right shrink-0">{b.count}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Submissions table */}
      <div className="border border-[#ecebe8] rounded-[16px] overflow-hidden bg-white">
        <div className="px-5 py-3 border-b border-[#ecebe8] flex items-center justify-between">
          <h2 className="text-[14px] font-[600] text-[#1c1c1c]">Danh sách bài nộp</h2>
          {submissions && submissions.length > 0 && (
            <span className="text-[12px] text-[#6e6e6e]">{submissions.length} bài</span>
          )}
        </div>

        {(!submissions || submissions.length === 0) ? (
          <div className="px-5 py-12 text-center text-[#6e6e6e] text-[14px]">
            Chưa có học sinh nộp bài.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[#ecebe8]">
                  {["Học sinh", "Điểm", "Thời gian làm", "Nộp lúc", ""].map((h) => (
                    <th key={h} className="text-left py-2.5 px-5 text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => {
                  const profile = sub.profiles as unknown as { name: string } | null;
                  const timeM = Math.floor((sub.time_spent_seconds ?? 0) / 60);
                  const timeS = (sub.time_spent_seconds ?? 0) % 60;
                  const date = new Date(sub.submitted_at).toLocaleDateString("vi-VN", {
                    day: "2-digit", month: "2-digit", year: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  });
                  return (
                    <tr key={sub.id} className="border-b border-[#f1f1f1] last:border-0 hover:bg-[#fafafa]">
                      <td className="py-3 px-5 font-[500] text-[#1c1c1c]">{profile?.name ?? "—"}</td>
                      <td className="py-3 px-5">
                        <span className={`font-[600] ${(sub.score ?? 0) >= 5 ? "text-[#2e7d32]" : "text-[#c62828]"}`}>
                          {sub.score?.toFixed(2)}/10
                        </span>
                      </td>
                      <td className="py-3 px-5 text-[#6e6e6e]">
                        {String(timeM).padStart(2, "0")}:{String(timeS).padStart(2, "0")}
                      </td>
                      <td className="py-3 px-5 text-[#6e6e6e] whitespace-nowrap">{date}</td>
                      <td className="py-3 px-5">
                        <Link href={`/results/${sub.id}`}
                          className="text-[13px] font-[600] text-[#ff4000] hover:underline whitespace-nowrap">
                          Xem chi tiết
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

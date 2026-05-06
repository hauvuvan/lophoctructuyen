"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

interface Props {
  exams: { id: string; title: string; subject: string }[];
  classes: { id: string; name: string }[];
}

export default function CreateSessionForm({ exams, classes }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [examId, setExamId] = useState(exams[0]?.id ?? "");
  const [classId, setClassId] = useState<string>("");
  const [openAt, setOpenAt] = useState("");
  const [closeAt, setCloseAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !examId) { setError("Vui lòng điền đầy đủ."); return; }

    // Validate thời gian
    if (openAt && closeAt && new Date(openAt) >= new Date(closeAt)) {
      setError("Thời gian đóng phải sau thời gian mở."); return;
    }

    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Xác định trạng thái ban đầu
    let status = "active";
    if (openAt) {
      const openDate = new Date(openAt);
      status = openDate > new Date() ? "scheduled" : "active";
    }

    const { error: err } = await supabase.from("quiz_sessions").insert({
      title, exam_id: examId, class_id: classId || null,
      teacher_id: user!.id, status,
      open_at: openAt ? new Date(openAt).toISOString() : null,
      close_at: closeAt ? new Date(closeAt).toISOString() : null,
    });
    if (err) { setError("Lỗi khi tạo bài kiểm tra."); setSaving(false); return; }
    router.push("/teacher/sessions");
    router.refresh();
  }

  return (
    <div className="bg-white rounded-[24px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="Tên bài kiểm tra *" placeholder="VD: KT HK1 Toán 12A1"
          value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-[600] text-[#1c1c1c]">Đề thi *</label>
          <select value={examId} onChange={(e) => setExamId(e.target.value)}
            className="w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] bg-white border border-[#ecebe8] rounded-[6px] outline-none focus:border-[#1c1c1c]">
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.subject ? `[${ex.subject}] ` : ""}{ex.title}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-[600] text-[#1c1c1c]">Lớp (tuỳ chọn)</label>
          <select value={classId} onChange={(e) => setClassId(e.target.value)}
            className="w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] bg-white border border-[#ecebe8] rounded-[6px] outline-none focus:border-[#1c1c1c]">
            <option value="">Mở cho tất cả học sinh</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Lịch trình mở/đóng */}
        <div className="border-t border-[#f1f1f1] pt-5">
          <h3 className="text-[14px] font-[600] text-[#1c1c1c] mb-3" style={{ fontFamily: "var(--font-bricolage)" }}>
            Lịch trình bài kiểm tra
          </h3>
          <p className="text-[12px] text-[#6e6e6e] mb-4">
            Để trống nếu muốn mở ngay hoặc không giới hạn thời gian đóng.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-[600] text-[#1c1c1c]">Thời gian mở</label>
              <input type="datetime-local" value={openAt}
                onChange={(e) => setOpenAt(e.target.value)}
                className="w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] bg-white border border-[#ecebe8] rounded-[6px] outline-none focus:border-[#1c1c1c]" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-[600] text-[#1c1c1c]">Thời gian đóng</label>
              <input type="datetime-local" value={closeAt}
                onChange={(e) => setCloseAt(e.target.value)}
                className="w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] bg-white border border-[#ecebe8] rounded-[6px] outline-none focus:border-[#1c1c1c]" />
            </div>
          </div>

          {/* Preview trạng thái */}
          {(openAt || closeAt) && (
            <div className="mt-3 bg-[#fafafa] rounded-[10px] p-3 text-[12px] text-[#6e6e6e]">
              {openAt && <p>🟢 Mở lúc: {new Date(openAt).toLocaleString("vi-VN")}</p>}
              {closeAt && <p>🔴 Đóng lúc: {new Date(closeAt).toLocaleString("vi-VN")}</p>}
              {openAt && new Date(openAt) > new Date() && (
                <p className="text-[#b38000] mt-1">⏳ Bài kiểm tra sẽ ở trạng thái &quot;Chờ mở&quot; cho đến thời gian mở.</p>
              )}
            </div>
          )}
        </div>

        {error && <p className="text-[13px] text-[#ff4000]">{error}</p>}
        <div className="flex gap-3 justify-end mt-2">
          <Button type="button" variant="secondary" onClick={() => router.back()}>Hủy</Button>
          <Button type="submit" disabled={saving}>{saving ? "Đang tạo..." : "Tạo bài kiểm tra"}</Button>
        </div>
      </form>
    </div>
  );
}

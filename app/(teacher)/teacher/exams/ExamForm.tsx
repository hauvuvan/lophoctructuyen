"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import type { QuestionType } from "@/lib/types";

type QDraft = { type: QuestionType; answer: string };

const TYPE_LABELS = { mc: "Trắc nghiệm (MC)", true_false: "Đúng / Sai", fill_number: "Điền số" };
const MC_OPTS = ["A", "B", "C", "D"];
const TF_LABELS = ["a", "b", "c", "d"];

function defaultAnswer(type: QuestionType): string {
  if (type === "true_false") return JSON.stringify([true, true, true, true]);
  if (type === "mc") return "A";
  return "";
}

function extractDriveId(input: string): string {
  const m = input.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : input;
}

function QuestionEditor({ idx, q, onChange }: {
  idx: number; q: QDraft; onChange: (updated: QDraft) => void
}) {
  function setType(type: QuestionType) { onChange({ type, answer: defaultAnswer(type) }); }

  function setMcAnswer(opt: string) { onChange({ ...q, answer: opt }); }

  function setTfAnswer(i: number, val: boolean) {
    const arr: boolean[] = JSON.parse(q.answer);
    arr[i] = val;
    onChange({ ...q, answer: JSON.stringify(arr) });
  }

  function setFillAnswer(v: string) { onChange({ ...q, answer: v }); }

  return (
    <div className="border border-[#ecebe8] rounded-[12px] p-4">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-[13px] font-[600] text-[#1c1c1c] w-14 shrink-0">Câu {idx + 1}</span>
        <div className="flex gap-1.5">
          {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={`px-3 py-1 rounded-full text-[12px] font-[600] cursor-pointer transition-colors ${
                q.type === t ? "bg-[#1c1c1c] text-white" : "bg-[#f1f1f1] text-[#6e6e6e] hover:bg-[#ecebe8]"
              }`}>
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {q.type === "mc" && (
        <div className="flex gap-2">
          {MC_OPTS.map((opt) => (
            <button key={opt} type="button" onClick={() => setMcAnswer(opt)}
              className={`w-10 h-10 rounded-full text-[13px] font-[600] cursor-pointer transition-colors ${
                q.answer === opt ? "bg-[#1c1c1c] text-white" : "bg-[#f1f1f1] text-[#6e6e6e] hover:bg-[#ecebe8]"
              }`}>
              {opt}
            </button>
          ))}
        </div>
      )}

      {q.type === "true_false" && (() => {
        const arr: boolean[] = JSON.parse(q.answer);
        return (
          <div className="flex gap-3">
            {TF_LABELS.map((label, i) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-[600] text-[#6e6e6e]">{label})</span>
                <button type="button" onClick={() => setTfAnswer(i, !arr[i])}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-[600] cursor-pointer transition-colors ${
                    arr[i] ? "bg-[#1c1c1c] text-white" : "bg-[#ff4000] text-white"
                  }`}>
                  {arr[i] ? "Đúng" : "Sai"}
                </button>
              </div>
            ))}
          </div>
        );
      })()}

      {q.type === "fill_number" && (
        <input type="text" value={q.answer}
          onChange={(e) => setFillAnswer(e.target.value)}
          placeholder="Đáp án số (VD: 3, -4, 1.5)"
          className="px-3 py-2 text-[14px] border border-[#ecebe8] rounded-[8px] outline-none focus:border-[#1c1c1c] w-48"
        />
      )}
    </div>
  );
}

interface Props { initialExamId?: string; initialData?: {
  title: string; subject: string; pdfFileId: string; solutionPdfFileId: string;
  timeLimitMinutes: number; isPublic?: boolean; questions: QDraft[];
}}

export default function ExamForm({ initialExamId, initialData }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [subject, setSubject] = useState(initialData?.subject ?? "");
  const [pdfUrl, setPdfUrl] = useState(initialData?.pdfFileId ?? "");
  const [solutionUrl, setSolutionUrl] = useState(initialData?.solutionPdfFileId ?? "");
  const [timeLimit, setTimeLimit] = useState(initialData?.timeLimitMinutes ?? 90);
  const [isPublic, setIsPublic] = useState(initialData?.isPublic ?? false);
  const [questions, setQuestions] = useState<QDraft[]>(
    initialData?.questions ?? [{ type: "mc", answer: "A" }]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pdfFileId = extractDriveId(pdfUrl);
  const solutionFileId = solutionUrl ? extractDriveId(solutionUrl) : "";

  function addQuestion(type: QuestionType) {
    setQuestions((prev) => [...prev, { type, answer: defaultAnswer(type) }]);
  }

  function updateQ(i: number, updated: QDraft) {
    setQuestions((prev) => { const n = [...prev]; n[i] = updated; return n; });
  }

  function removeQ(i: number) {
    setQuestions((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title || !pdfFileId) { setError("Vui lòng điền tên đề và Google Drive URL."); return; }
    if (questions.length === 0) { setError("Đề thi phải có ít nhất 1 câu hỏi."); return; }
    setSaving(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    try {
      let examId = initialExamId;
      if (!examId) {
        const { data: exam, error: examErr } = await supabase.from("exams").insert({
          title, subject, pdf_file_id: pdfFileId,
          solution_pdf_file_id: solutionFileId || null,
          time_limit_minutes: timeLimit, teacher_id: user!.id,
          is_public: isPublic,
        }).select("id").single();
        if (examErr) throw examErr;
        examId = exam.id;
      } else {
        await supabase.from("exams").update({
          title, subject, pdf_file_id: pdfFileId,
          solution_pdf_file_id: solutionFileId || null,
          time_limit_minutes: timeLimit,
          is_public: isPublic,
        }).eq("id", examId);
        await supabase.from("questions").delete().eq("exam_id", examId);
      }

      const qRows = questions.map((q, i) => ({
        exam_id: examId!, order_num: i + 1, type: q.type, answer_key: q.answer,
      }));
      await supabase.from("questions").insert(qRows);

      router.push("/teacher/exams");
      router.refresh();
    } catch {
      setError("Lỗi khi lưu đề thi. Vui lòng thử lại.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Basic info */}
      <div className="bg-white rounded-[24px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <h2 className="text-[16px] font-[600] text-[#1c1c1c] mb-4" style={{ fontFamily: "var(--font-bricolage)" }}>
          Thông tin cơ bản
        </h2>
        <div className="flex flex-col gap-4">
          <Input label="Tên đề thi *" placeholder="VD: Kiểm tra Toán HK1 2025"
            value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Môn học" placeholder="Toán, Lý, Hóa..."
              value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Input label="Thời gian (phút) *" type="number" min={1}
              value={timeLimit} onChange={(e) => setTimeLimit(Number(e.target.value))} required />
          </div>
          <label className="flex items-center gap-2 mt-2 cursor-pointer group">
            <div className="relative flex items-center justify-center w-5 h-5 border border-[#ecebe8] rounded-[6px] group-hover:border-[#1c1c1c] transition-colors">
              <input type="checkbox" className="sr-only"
                checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
              {isPublic && <div className="w-3 h-3 bg-[#1c1c1c] rounded-[3px]" />}
            </div>
            <div>
              <p className="text-[14px] font-[500] text-[#1c1c1c]">Bài kiểm tra chung (Công khai)</p>
              <p className="text-[12px] text-[#6e6e6e]">Nếu chọn, tất cả học sinh đều có thể thấy và làm bài này (không cần vào lớp).</p>
            </div>
          </label>
        </div>
      </div>

      {/* PDF */}
      <div className="bg-white rounded-[24px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <h2 className="text-[16px] font-[600] text-[#1c1c1c] mb-1" style={{ fontFamily: "var(--font-bricolage)" }}>
          File PDF
        </h2>
        <p className="text-[12px] text-[#6e6e6e] mb-4">Dán link Google Drive (chia sẻ công khai)</p>
        <div className="flex flex-col gap-3">
          <Input label="PDF đề thi *" placeholder="https://drive.google.com/file/d/..."
            value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} required />
          <Input label="PDF lời giải (tuỳ chọn)" placeholder="https://drive.google.com/file/d/..."
            value={solutionUrl} onChange={(e) => setSolutionUrl(e.target.value)} />
        </div>
        {pdfFileId && pdfFileId !== pdfUrl && (
          <div className="mt-3 rounded-[10px] overflow-hidden bg-[#f1f1f1] h-[160px]">
            <iframe src={`https://drive.google.com/file/d/${pdfFileId}/preview`}
              className="w-full h-full border-0" title="Preview" />
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="bg-white rounded-[24px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
            Câu hỏi & Đáp án ({questions.length} câu)
          </h2>
          <div className="flex gap-1.5">
            {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
              <button key={t} type="button" onClick={() => addQuestion(t)}
                className="px-3 py-1.5 text-[12px] font-[600] rounded-full border border-[#ecebe8] text-[#6e6e6e] hover:bg-[#f1f1f1] cursor-pointer">
                + {TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {questions.length === 0 ? (
          <p className="text-[13px] text-[#6e6e6e] text-center py-6">Chưa có câu hỏi. Nhấn nút ở trên để thêm.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {questions.map((q, i) => (
              <div key={i} className="relative">
                <QuestionEditor idx={i} q={q} onChange={(u) => updateQ(i, u)} />
                <button type="button" onClick={() => removeQ(i)}
                  className="absolute top-3 right-3 text-[11px] text-[#6e6e6e] hover:text-[#ff4000] cursor-pointer">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-[13px] text-[#ff4000] text-center">{error}</p>}

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Hủy</Button>
        <Button type="submit" disabled={saving}>{saving ? "Đang lưu..." : initialExamId ? "Cập nhật" : "Tạo đề thi"}</Button>
      </div>
    </form>
  );
}

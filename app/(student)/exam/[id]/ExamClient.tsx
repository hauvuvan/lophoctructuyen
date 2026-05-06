"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import PDFEmbed from "@/components/exam/PDFEmbed";
import Timer from "@/components/exam/Timer";
import QuestionNav from "@/components/exam/QuestionNav";
import MCAnswerPanel from "@/components/exam/MCAnswerPanel";
import TrueFalsePanel from "@/components/exam/TrueFalsePanel";
import FillNumberPanel from "@/components/exam/FillNumberPanel";
import Button from "@/components/ui/Button";
import { isAnswered } from "@/lib/scoring";
import type { QuestionType } from "@/lib/types";

interface ClientQuestion {
  id: string;
  order_num: number;
  type: QuestionType;
}

interface ExamClientProps {
  examId: string;
  title: string;
  subject: string;
  pdfFileId: string;
  timeLimitMinutes: number;
  questions: ClientQuestion[];
  sessionId: string | null;
}

export default function ExamClient({
  examId, title, subject, pdfFileId, timeLimitMinutes, questions, sessionId,
}: ExamClientProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string | null>>(
    Object.fromEntries(questions.map((q) => [q.id, null]))
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const startTime = useRef(Date.now());

  const currentQ = questions[currentIdx];
  const answeredCount = questions.filter((q) => isAnswered(q, answers[q.id])).length;
  const unanswered = questions.length - answeredCount;

  const setAnswer = useCallback((qId: string, val: string | null) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  }, []);

  const submitExam = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    const timeSpent = Math.floor((Date.now() - startTime.current) / 1000);
    const payload = questions.map((q) => ({ questionId: q.id, answer: answers[q.id] }));
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId, answers: payload, timeSpentSeconds: timeSpent, sessionId }),
      });
      const data = await res.json();
      if (res.ok || res.status === 409) {
        router.push(`/results/${data.submissionId ?? data.id}`);
      } else {
        setSubmitting(false);
      }
    } catch {
      setSubmitting(false);
    }
  }, [examId, questions, answers, submitting, router]);

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Header */}
      <div className="flex items-center px-6 py-3 bg-white border-b border-[#ecebe8]">
        <div>
          <p className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider">{subject}</p>
          <h1 className="text-[16px] font-[600] text-[#1c1c1c]"
            style={{ fontFamily: "var(--font-bricolage)" }}>{title}</h1>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* PDF */}
        <div className="flex-1 p-4 overflow-hidden">
          <PDFEmbed fileId={pdfFileId} />
        </div>

        {/* Answer panel */}
        <div className="w-[320px] flex flex-col gap-4 p-4 overflow-y-auto bg-[#fafafa] border-l border-[#ecebe8]">
          <Timer
            totalSeconds={timeLimitMinutes * 60}
            onExpire={submitExam}
          />

          <QuestionNav
            questions={questions}
            answers={answers}
            currentIdx={currentIdx}
            onSelect={setCurrentIdx}
          />

          {/* Current question */}
          <div className="bg-white rounded-[16px] p-4" style={{ boxShadow: "var(--shadow-card)" }}>
            <p className="text-[12px] font-[600] text-[#6e6e6e] mb-3">
              Câu {currentQ.order_num}
              {currentQ.type === "mc" && " — Chọn 1 đáp án"}
              {currentQ.type === "true_false" && " — Đúng / Sai từng mệnh đề"}
              {currentQ.type === "fill_number" && " — Điền đáp án số"}
            </p>

            {currentQ.type === "mc" && (
              <MCAnswerPanel
                selected={answers[currentQ.id]}
                onSelect={(v) => setAnswer(currentQ.id, v)}
              />
            )}
            {currentQ.type === "true_false" && (
              <TrueFalsePanel
                value={answers[currentQ.id]}
                onChange={(v) => setAnswer(currentQ.id, v)}
              />
            )}
            {currentQ.type === "fill_number" && (
              <FillNumberPanel
                value={answers[currentQ.id]}
                onChange={(v) => setAnswer(currentQ.id, v)}
              />
            )}
          </div>

          {/* Navigation arrows */}
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1"
              disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => i - 1)}>
              ← Trước
            </Button>
            <Button variant="secondary" size="sm" className="flex-1"
              disabled={currentIdx === questions.length - 1} onClick={() => setCurrentIdx((i) => i + 1)}>
              Sau →
            </Button>
          </div>

          <div className="mt-auto flex flex-col gap-2">
            {unanswered > 0 && (
              <p className="text-[12px] text-[#6e6e6e] text-center">Còn {unanswered} câu chưa trả lời</p>
            )}
            <Button onClick={() => setShowConfirm(true)} disabled={submitting} className="w-full">
              {submitting ? "Đang nộp..." : "Nộp bài"}
            </Button>
          </div>
        </div>
      </div>

      {/* Confirm modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[24px] p-6 w-full max-w-[360px]" style={{ boxShadow: "var(--shadow-card)" }}>
            <h2 className="text-[20px] font-[600] text-[#1c1c1c] mb-2"
              style={{ fontFamily: "var(--font-bricolage)" }}>Xác nhận nộp bài</h2>
            <p className="text-[14px] text-[#6e6e6e] mb-4">
              Đã trả lời <strong className="text-[#1c1c1c]">{answeredCount}/{questions.length}</strong> câu.{" "}
              {unanswered > 0 && <span className="text-[#ff4000]">{unanswered} câu bỏ trống.</span>}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowConfirm(false)}>
                Tiếp tục làm
              </Button>
              <Button className="flex-1" onClick={() => { setShowConfirm(false); submitExam(); }}>
                Nộp bài
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ExamForm from "../../ExamForm";
import type { QuestionType } from "@/lib/types";

export default async function EditExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: exam } = await supabase
    .from("exams")
    .select("*, questions(order_num, type, answer_key)")
    .eq("id", id)
    .eq("teacher_id", user!.id)
    .single();

  if (!exam) redirect("/teacher/exams");

  const questions = (exam.questions as { order_num: number; type: QuestionType; answer_key: string }[])
    .sort((a, b) => a.order_num - b.order_num)
    .map((q) => ({ type: q.type, answer: q.answer_key }));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[32px] font-[600] text-[#1c1c1c]"
          style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>Sửa đề thi</h1>
      </div>
      <ExamForm
        initialExamId={id}
        initialData={{
          title: exam.title,
          subject: exam.subject,
          pdfFileId: exam.pdf_file_id,
          solutionPdfFileId: exam.solution_pdf_file_id ?? "",
          timeLimitMinutes: exam.time_limit_minutes,
          isPublic: exam.is_public ?? false,
          questions,
        }}
      />
    </div>
  );
}

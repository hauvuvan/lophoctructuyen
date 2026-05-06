import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ExamClient from "./ExamClient";

export default async function ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { id } = await params;
  const { session: sessionId } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: exam } = await supabase
    .from("exams")
    .select("*, questions(id, order_num, type, answer_key)")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (!exam) redirect("/dashboard");

  // Nếu đã nộp bài → xem kết quả
  const { data: existing } = await supabase
    .from("submissions")
    .select("id")
    .eq("exam_id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existing) redirect(`/results/${existing.id}`);

  const questions = (exam.questions as { id: string; order_num: number; type: string; answer_key: string }[])
    .sort((a, b) => a.order_num - b.order_num)
    .map(({ answer_key: _, ...q }) => ({ ...q, type: q.type as import("@/lib/types").QuestionType }));

  return (
    <ExamClient
      examId={exam.id}
      title={exam.title}
      subject={exam.subject}
      pdfFileId={exam.pdf_file_id}
      timeLimitMinutes={exam.time_limit_minutes}
      questions={questions}
      sessionId={sessionId ?? null}
    />
  );
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { scoreQuestion } from "@/lib/scoring";
import type { Question } from "@/lib/types";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { examId, answers, timeSpentSeconds, sessionId } = body as {
    examId: string;
    answers: { questionId: string; answer: string | null }[];
    timeSpentSeconds: number;
    sessionId?: string | null;
  };

  // Lấy đề thi + câu hỏi với đáp án
  const { data: exam } = await supabase
    .from("exams")
    .select("id, subject, questions(id, order_num, type, answer_key)")
    .eq("id", examId)
    .single();

  if (!exam) return NextResponse.json({ error: "Không tìm thấy đề thi" }, { status: 404 });

  // Kiểm tra đã nộp chưa
  const { data: existing } = await supabase
    .from("submissions")
    .select("id")
    .eq("exam_id", examId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ submissionId: existing.id, error: "Đã nộp bài" }, { status: 409 });
  }

  const questions = exam.questions as Question[];
  const answerMap = new Map(answers.map((a) => [a.questionId, a.answer]));

  // Tính điểm từng câu
  let totalScore = 0;
  const answerRows: { question_id: string; answer: string | null; points_earned: number }[] = [];

  for (const q of questions) {
    const ans = answerMap.get(q.id) ?? null;
    const points = scoreQuestion(q, ans, exam.subject || "");
    totalScore += points;
    answerRows.push({ question_id: q.id, answer: ans, points_earned: points });
  }

  const score = parseFloat(Math.min(totalScore, 10).toFixed(2));

  // Tạo submission
  const { data: submission, error: subErr } = await supabase
    .from("submissions")
    .insert({
      exam_id: examId,
      student_id: user.id,
      score,
      time_spent_seconds: timeSpentSeconds,
      ...(sessionId ? { quiz_session_id: sessionId } : {}),
    })
    .select("id")
    .single();

  if (subErr || !submission) {
    return NextResponse.json({ error: "Lỗi khi lưu bài" }, { status: 500 });
  }

  // Lưu từng đáp án
  await supabase.from("submission_answers").insert(
    answerRows.map((r) => ({ ...r, submission_id: submission.id }))
  );

  return NextResponse.json({ submissionId: submission.id }, { status: 201 });
}

export async function GET(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const examId = searchParams.get("examId");

  let query = supabase.from("submissions").select("*, exams(title, subject)");
  if (examId) query = query.eq("exam_id", examId);
  query = query.eq("student_id", user.id).order("submitted_at", { ascending: false });

  const { data } = await query;
  return NextResponse.json(data ?? []);
}

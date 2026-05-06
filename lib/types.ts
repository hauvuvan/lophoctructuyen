export type Role = "teacher" | "student";

export interface Profile {
  id: string;
  name: string;
  role: Role;
  created_at: string;
}

export type QuestionType = "mc" | "true_false" | "fill_number";

export interface Question {
  id: string;
  exam_id: string;
  order_num: number;
  type: QuestionType;
  answer_key: string;
  // Parsed helpers (not in DB)
  answerKeyParsed?: string | boolean[];
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  pdf_file_id: string;
  solution_pdf_file_id?: string | null;
  time_limit_minutes: number;
  teacher_id: string;
  created_at: string;
  is_active: boolean;
  questions?: Question[];
}

export interface Class {
  id: string;
  name: string;
  description: string;
  teacher_id: string;
  created_at: string;
}

export interface QuizSession {
  id: string;
  exam_id: string;
  class_id: string | null;
  teacher_id: string;
  title: string;
  status: "active" | "completed";
  created_at: string;
  exam?: Exam;
  class?: Class;
}

export interface Submission {
  id: string;
  exam_id: string;
  quiz_session_id: string | null;
  student_id: string;
  score: number;
  time_spent_seconds: number;
  submitted_at: string;
}

export interface SubmissionAnswer {
  id: string;
  submission_id: string;
  question_id: string;
  answer: string | null;
  points_earned: number;
}

// Answer format per question type:
// mc:          "A" | "B" | "C" | "D" | null
// true_false:  JSON string of (boolean|null)[] length 4, e.g. '["true",null,"false","true"]'
// fill_number: numeric string e.g. "1.5" | null
export type RawAnswer = string | null;

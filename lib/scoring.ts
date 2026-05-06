import type { Question } from "./types";

export function scoreQuestion(question: Question, answer: string | null, subject?: string): number {
  if (!answer) return 0;

  if (question.type === "mc") {
    return answer === question.answer_key ? 0.25 : 0;
  }

  if (question.type === "fill_number") {
    const normalize = (s: string) => parseFloat(s.replace(",", "."));
    try {
      const correct = normalize(question.answer_key);
      const student = normalize(answer);
      if (isNaN(student)) return 0;
      if (student === correct) {
        // Toán học (và biến thể) được 0.5 điểm, các môn khác được 0.25 điểm
        const isMath = subject?.toLowerCase().includes("toán");
        return isMath ? 0.5 : 0.25;
      }
      return 0;
    } catch {
      return 0;
    }
  }

  if (question.type === "true_false") {
    try {
      const correct: boolean[] = JSON.parse(question.answer_key);
      const student: (boolean | null)[] = JSON.parse(answer);
      const correctCount = correct.filter((c, i) => student[i] !== null && student[i] === c).length;
      if (correctCount === 4) return 1.0;
      if (correctCount === 3) return 0.5;
      if (correctCount === 2) return 0.25;
      if (correctCount === 1) return 0.1;
      return 0;
    } catch {
      return 0;
    }
  }

  return 0;
}

export function isAnswered(question: { type: string }, answer: string | null): boolean {
  if (!answer) return false;
  if (question.type === "true_false") {
    try {
      const arr: (boolean | null)[] = JSON.parse(answer);
      return arr.some((v) => v !== null);
    } catch {
      return false;
    }
  }
  return true;
}

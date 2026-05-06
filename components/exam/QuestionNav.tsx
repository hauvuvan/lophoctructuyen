"use client";

import { isAnswered } from "@/lib/scoring";
import type { QuestionType } from "@/lib/types";

interface NavQuestion {
  id: string;
  order_num: number;
  type: QuestionType;
}

interface Props {
  questions: NavQuestion[];
  answers: Record<string, string | null>;
  currentIdx: number;
  onSelect: (idx: number) => void;
}

export default function QuestionNav({ questions, answers, currentIdx, onSelect }: Props) {
  const answeredCount = questions.filter((q) => isAnswered(q, answers[q.id])).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-[600] text-[#1c1c1c]">Danh sách câu hỏi</p>
        <p className="text-[12px] text-[#6e6e6e]">{answeredCount}/{questions.length} đã trả lời</p>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {questions.map((q, i) => {
          const done = isAnswered(q, answers[q.id]);
          const isCurrent = currentIdx === i;
          const typeColor =
            q.type === "true_false" ? "border-[#ff4000]/30" :
            q.type === "fill_number" ? "border-blue-300" : "";
          return (
            <button key={q.id} onClick={() => onSelect(i)}
              title={q.type === "mc" ? "Trắc nghiệm" : q.type === "true_false" ? "Đúng/Sai" : "Điền số"}
              className={`aspect-square rounded-[8px] text-[12px] font-[600] transition-all cursor-pointer border ${
                isCurrent
                  ? "bg-[#1c1c1c] text-white border-transparent scale-105"
                  : done
                  ? `bg-[#1c1c1c]/10 text-[#1c1c1c] ${typeColor}`
                  : `bg-[#f1f1f1] text-[#6e6e6e] hover:bg-[#ecebe8] border-transparent`
              }`}>
              {q.order_num}
            </button>
          );
        })}
      </div>
      <div className="flex gap-3 mt-2 text-[11px] text-[#6e6e6e]">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1c1c1c]/20 border border-transparent inline-block" />MC</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1c1c1c]/20 border border-[#ff4000]/30 inline-block" />Đúng/Sai</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1c1c1c]/20 border border-blue-300 inline-block" />Điền số</span>
      </div>
    </div>
  );
}

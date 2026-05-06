"use client";

const OPTIONS = ["A", "B", "C", "D"];

interface Props {
  selected: string | null;
  onSelect: (v: string) => void;
}

export default function MCAnswerPanel({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {OPTIONS.map((opt) => (
        <button key={opt} onClick={() => onSelect(opt)}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-[10px] text-[14px] font-[600] transition-all cursor-pointer ${
            selected === opt
              ? "bg-[#1c1c1c] text-white"
              : "bg-[#f1f1f1] text-[#1c1c1c] hover:bg-[#ecebe8]"
          }`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-[600] shrink-0 ${
            selected === opt ? "bg-white text-[#1c1c1c]" : "bg-[#ecebe8] text-[#6e6e6e]"
          }`}>{opt}</span>
          Đáp án {opt}
        </button>
      ))}
    </div>
  );
}

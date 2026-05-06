"use client";

const LABELS = ["a", "b", "c", "d"];

interface Props {
  value: string | null;
  onChange: (v: string) => void;
}

function parseValue(v: string | null): (boolean | null)[] {
  if (!v) return [null, null, null, null];
  try { return JSON.parse(v); } catch { return [null, null, null, null]; }
}

function stringify(arr: (boolean | null)[]): string {
  return JSON.stringify(arr);
}

export default function TrueFalsePanel({ value, onChange }: Props) {
  const current = parseValue(value);

  function toggle(idx: number, val: boolean) {
    const next = [...current];
    next[idx] = current[idx] === val ? null : val;
    onChange(stringify(next));
  }

  return (
    <div className="flex flex-col gap-2">
      {LABELS.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <span className="w-5 text-[13px] font-[600] text-[#6e6e6e]">{label})</span>
          <button onClick={() => toggle(i, true)}
            className={`flex-1 py-2 rounded-[8px] text-[13px] font-[600] transition-colors cursor-pointer ${
              current[i] === true
                ? "bg-[#1c1c1c] text-white"
                : "bg-[#f1f1f1] text-[#1c1c1c] hover:bg-[#ecebe8]"
            }`}>
            Đúng
          </button>
          <button onClick={() => toggle(i, false)}
            className={`flex-1 py-2 rounded-[8px] text-[13px] font-[600] transition-colors cursor-pointer ${
              current[i] === false
                ? "bg-[#ff4000] text-white"
                : "bg-[#f1f1f1] text-[#1c1c1c] hover:bg-[#ecebe8]"
            }`}>
            Sai
          </button>
        </div>
      ))}
    </div>
  );
}

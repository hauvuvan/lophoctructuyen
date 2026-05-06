"use client";

interface Props {
  value: string | null;
  onChange: (v: string | null) => void;
}

export default function FillNumberPanel({ value, onChange }: Props) {
  function handleChange(raw: string) {
    if (raw === "" || raw === "-") { onChange(raw || null); return; }
    // Chấp nhận: số nguyên dương/âm, thập phân dấu . hoặc ,
    if (/^-?\d*[,.]?\d*$/.test(raw)) onChange(raw);
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        type="text"
        inputMode="decimal"
        value={value ?? ""}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Nhập số (VD: 3, -4, 1.5)"
        className="w-full px-4 py-3 text-[16px] font-[600] text-[#1c1c1c] text-center border-2 rounded-[10px] outline-none transition-colors placeholder:text-[#6e6e6e] placeholder:font-[400] focus:border-[#1c1c1c]"
        style={{ borderColor: value ? "#1c1c1c" : "#ecebe8" }}
      />
      <p className="text-[11px] text-[#6e6e6e] text-center">
        Nhập số nguyên hoặc thập phân (dấu . hoặc ,) — không ghi đơn vị
      </p>
    </div>
  );
}

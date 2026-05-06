"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CleanupButton({ days, count }: { days: number; count: number }) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();

  async function handleCleanup() {
    if (!confirm) { setConfirm(true); return; }
    setLoading(true);
    const res = await fetch("/api/teacher/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ days }),
    });
    const json = await res.json();
    setLoading(false);
    setConfirm(false);
    if (!res.ok) { alert(json.error ?? "Lỗi dọn dẹp"); return; }
    alert(`Đã xoá ${json.deleted} tài khoản không hoạt động.`);
    router.refresh();
  }

  if (count === 0) {
    return (
      <span className="text-[12px] text-[#6e6e6e]">Không có tài khoản nào cần dọn dẹp.</span>
    );
  }

  if (confirm) {
    return (
      <span className="flex items-center gap-2">
        <span className="text-[12px] text-[#1c1c1c]">Xoá {count} tài khoản?</span>
        <button onClick={() => setConfirm(false)} className="text-[12px] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer">
          Huỷ
        </button>
        <button
          onClick={handleCleanup}
          disabled={loading}
          className="text-[12px] font-[600] text-white bg-red-500 hover:bg-red-600 rounded-full px-3 py-1 cursor-pointer disabled:opacity-50"
        >
          {loading ? "Đang xoá..." : "Xác nhận xoá"}
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={handleCleanup}
      className="inline-flex items-center gap-1.5 text-[12px] font-[600] text-white bg-[#1c1c1c] hover:bg-black rounded-full px-3 py-1.5 cursor-pointer transition-colors"
    >
      Dọn dẹp ngay ({count})
    </button>
  );
}

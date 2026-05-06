"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteAccountButton({ id, name }: { id: string; name: string }) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm) { setConfirm(true); return; }
    setLoading(true);
    const res = await fetch(`/api/teacher/accounts/${id}`, { method: "DELETE" });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) { alert(json.error ?? "Lỗi xoá tài khoản"); setConfirm(false); return; }
    router.refresh();
  }

  if (confirm) {
    return (
      <span className="flex items-center gap-1.5">
        <button
          onClick={() => setConfirm(false)}
          className="text-[11px] font-[500] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer"
        >
          Huỷ
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="text-[11px] font-[600] text-white bg-red-500 hover:bg-red-600 rounded-full px-2.5 py-0.5 cursor-pointer disabled:opacity-50"
        >
          {loading ? "..." : "Xác nhận"}
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={handleDelete}
      title={`Xoá tài khoản ${name}`}
      className="text-[11px] font-[500] text-[#6e6e6e] hover:text-red-500 cursor-pointer transition-colors"
    >
      Xoá
    </button>
  );
}

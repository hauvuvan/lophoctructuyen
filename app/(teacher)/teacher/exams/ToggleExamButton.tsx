"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export default function ToggleExamButton({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("exams").update({ is_active: !isActive }).eq("id", id);
    setLoading(false);
    if (error) {
      toast("Cập nhật thất bại.", "error");
    } else {
      toast(isActive ? "Đã đóng đề thi." : "Đã mở đề thi.", "success");
      router.refresh();
    }
  }

  return (
    <button onClick={toggle} disabled={loading}
      className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer disabled:opacity-50">
      {loading ? "..." : isActive ? "Đóng" : "Mở"}
    </button>
  );
}

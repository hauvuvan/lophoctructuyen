"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export default function ToggleSessionButton({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isActive = status === "active" || status === "scheduled";

  async function toggle() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("quiz_sessions")
      .update({ status: isActive ? "closed" : "active" }).eq("id", id);
    setLoading(false);
    if (error) {
      toast("Cập nhật thất bại.", "error");
    } else {
      toast(isActive ? "Đã đóng bài kiểm tra." : "Đã mở lại bài kiểm tra.", "success");
      router.refresh();
    }
  }

  return (
    <button onClick={toggle} disabled={loading}
      className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer disabled:opacity-50">
      {loading ? "..." : isActive ? "Đóng bài" : "Mở lại"}
    </button>
  );
}

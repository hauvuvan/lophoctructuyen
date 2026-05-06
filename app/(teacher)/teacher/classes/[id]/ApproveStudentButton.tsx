"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { createClient } from "@/lib/supabase/client";

export default function ApproveStudentButton({ classId, studentId, studentName }: {
  classId: string; studentId: string; studentName?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function approve() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("class_students")
      .update({ status: "approved" })
      .eq("class_id", classId).eq("student_id", studentId);
    
    setLoading(false);
    
    if (error) {
      toast("Không thể duyệt học sinh. Vui lòng thử lại.", "error");
    } else {
      toast(`Đã duyệt ${studentName ?? "học sinh"} vào lớp.`, "success");
      router.refresh();
    }
  }

  return (
    <button onClick={approve} disabled={loading}
      className="text-[12px] font-[600] text-[#00a300] hover:underline cursor-pointer disabled:opacity-50">
      {loading ? "Đang duyệt..." : "Duyệt"}
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { toast } from "@/lib/toast";
import { createClient } from "@/lib/supabase/client";

export default function RemoveStudentButton({ classId, studentId, studentName }: {
  classId: string; studentId: string; studentName?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function confirm() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("class_students")
      .delete().eq("class_id", classId).eq("student_id", studentId);
    setLoading(false);
    setOpen(false);
    if (error) {
      toast("Không thể xóa học sinh. Vui lòng thử lại.", "error");
    } else {
      toast(`Đã xóa ${studentName ?? "học sinh"} khỏi lớp.`, "success");
      router.refresh();
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="text-[12px] font-[600] text-[#ff4000] hover:underline cursor-pointer">
        Xóa
      </button>
      <ConfirmModal
        open={open}
        title="Xóa học sinh khỏi lớp?"
        description={studentName ? `"${studentName}" sẽ bị xóa khỏi lớp.` : undefined}
        confirmLabel="Xóa"
        danger
        loading={loading}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

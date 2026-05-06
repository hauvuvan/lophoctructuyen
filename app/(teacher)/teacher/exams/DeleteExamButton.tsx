"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { toast } from "@/lib/toast";

export default function DeleteExamButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function confirm() {
    setLoading(true);
    const res = await fetch(`/api/teacher/exams/${id}`, { method: "DELETE" });
    setLoading(false);
    setOpen(false);
    if (res.ok) {
      toast("Đã xóa đề thi thành công.", "success");
      router.refresh();
    } else {
      toast("Xóa thất bại. Vui lòng thử lại.", "error");
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="text-[13px] font-[600] text-[#ff4000] hover:underline cursor-pointer">
        Xóa
      </button>
      <ConfirmModal
        open={open}
        title="Xóa đề thi?"
        description={`Đề thi "${title}" và tất cả dữ liệu liên quan sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa"
        danger
        loading={loading}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

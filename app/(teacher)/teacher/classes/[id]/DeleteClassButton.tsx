"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { toast } from "@/lib/toast";
import { createClient } from "@/lib/supabase/client";

export default function DeleteClassButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function confirm() {
    setLoading(true);
    const supabase = createClient();
    await supabase.from("class_students").delete().eq("class_id", id);
    const { error } = await supabase.from("classes").delete().eq("id", id);
    setLoading(false);
    setOpen(false);
    if (error) {
      toast("Xóa lớp thất bại. Vui lòng thử lại.", "error");
    } else {
      toast(`Đã xóa lớp "${name}".`, "success");
      router.push("/teacher/classes");
      router.refresh();
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="text-[13px] font-[600] text-[#ff4000] hover:underline cursor-pointer">
        Xóa lớp
      </button>
      <ConfirmModal
        open={open}
        title="Xóa lớp học?"
        description={`Lớp "${name}" và danh sách học sinh sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa"
        danger
        loading={loading}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

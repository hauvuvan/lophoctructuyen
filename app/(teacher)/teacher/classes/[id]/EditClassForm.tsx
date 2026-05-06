"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

interface Props { id: string; name: string; description: string | null; }

export default function EditClassForm({ id, name, description }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(name);
  const [newDesc, setNewDesc] = useState(description ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!newName.trim()) { toast("Tên lớp không được để trống.", "error"); return; }
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("classes")
      .update({ name: newName.trim(), description: newDesc.trim() || null })
      .eq("id", id);
    setSaving(false);
    if (error) {
      toast("Cập nhật thất bại. Vui lòng thử lại.", "error");
    } else {
      toast("Đã cập nhật thông tin lớp.", "success");
      setEditing(false);
      router.refresh();
    }
  }

  if (!editing) {
    return (
      <button onClick={() => setEditing(true)}
        className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer">
        Sửa thông tin
      </button>
    );
  }

  return (
    <div className="bg-white rounded-[24px] p-6 mb-4" style={{ boxShadow: "var(--shadow-card)" }}>
      <h2 className="text-[16px] font-[600] text-[#1c1c1c] mb-4" style={{ fontFamily: "var(--font-bricolage)" }}>
        Sửa thông tin lớp
      </h2>
      <div className="flex flex-col gap-3">
        <Input label="Tên lớp *" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <Input label="Mô tả" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" type="button" size="sm"
            onClick={() => { setEditing(false); setNewName(name); setNewDesc(description ?? ""); }}>
            Hủy
          </Button>
          <Button type="button" size="sm" disabled={saving} onClick={save}>
            {saving ? "Đang lưu..." : "Lưu"}
          </Button>
        </div>
      </div>
    </div>
  );
}

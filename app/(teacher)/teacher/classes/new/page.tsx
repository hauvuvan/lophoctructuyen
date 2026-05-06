"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function NewClassPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast("Vui lòng nhập tên lớp.", "error"); return; }
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("classes").insert({
      name: name.trim(), description: description.trim() || null, teacher_id: user!.id,
    });
    setSaving(false);
    if (error) {
      toast("Lỗi khi tạo lớp. Vui lòng thử lại.", "error");
    } else {
      toast(`Đã tạo lớp "${name.trim()}" thành công.`, "success");
      router.push("/teacher/classes");
      router.refresh();
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-[28px] sm:text-[32px] font-[600] text-[#1c1c1c] mb-8"
        style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
        Tạo lớp mới
      </h1>
      <div className="bg-white rounded-[24px] p-6" style={{ boxShadow: "var(--shadow-card)" }}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Tên lớp *" placeholder="VD: Lớp 12A1" value={name}
            onChange={(e) => setName(e.target.value)} required autoFocus />
          <Input label="Mô tả" placeholder="VD: Năm học 2025-2026" value={description}
            onChange={(e) => setDescription(e.target.value)} />
          <div className="flex gap-3 justify-end mt-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>Hủy</Button>
            <Button type="submit" disabled={saving}>{saving ? "Đang tạo..." : "Tạo lớp"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

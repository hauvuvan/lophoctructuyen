"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function AddStudentForm({ classId }: { classId: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const res = await fetch("/api/teacher/find-student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();

    if (!res.ok || !data.studentId) {
      toast("Không tìm thấy học sinh với email này.", "error");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from("class_students")
      .upsert({ class_id: classId, student_id: data.studentId, status: "approved" });

    if (error) {
      toast("Học sinh đã trong lớp hoặc có lỗi xảy ra.", "error");
    } else {
      toast(`Đã thêm ${data.name} vào lớp.`, "success");
      setEmail("");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handle}>
      <div className="flex gap-3">
        <div className="flex-1">
          <Input placeholder="Email học sinh (VD: hs001@school.vn)"
            type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <Button type="submit" disabled={loading} size="sm">
          {loading ? "..." : "Thêm"}
        </Button>
      </div>
    </form>
  );
}

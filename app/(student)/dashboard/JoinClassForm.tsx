"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function JoinClassForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    const res = await fetch("/api/student/join-class", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Không thể tham gia lớp.", "error");
    } else {
      toast(`Đã gửi yêu cầu tham gia lớp "${data.className}". Vui lòng chờ giáo viên duyệt!`, "success");
      setCode("");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="bg-white rounded-[24px] p-5 mb-8" style={{ boxShadow: "var(--shadow-card)" }}>
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <p className="text-[13px] font-[600] text-[#1c1c1c] mb-1">Tham gia lớp học</p>
          <Input
            placeholder="Nhập mã lớp (VD: CCD816)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
        </div>
        <Button type="button" size="sm" disabled={loading || !code.trim()} onClick={handle as never}>
          {loading ? "..." : "Tham gia"}
        </Button>
      </div>
    </div>
  );
}

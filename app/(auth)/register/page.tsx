"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [classCode, setClassCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Mật khẩu tối thiểu 6 ký tự."); return; }
    setLoading(true);
    const supabase = createClient();

    const { error: authError } = await supabase.auth.signUp({
      email, password,
      options: { data: { name, role: "student" } },
    });
    if (authError) { setError(authError.message); setLoading(false); return; }

    if (classCode.trim()) {
      await fetch("/api/student/join-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: classCode.trim() }),
      });
    }
    window.location.href = "/";
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <h1 className="text-[32px] font-[600] text-[#1c1c1c] mb-2"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
            Tạo tài khoản
          </h1>
          <p className="text-[14px] text-[#6e6e6e]">Lớp học của thầy X</p>
        </div>

        <div className="bg-white rounded-[30px] p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Họ và tên *" placeholder="Nguyễn Văn A"
              value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
            <Input label="Email *" type="email" placeholder="ten@truong.edu.vn"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input label="Mật khẩu *" type="password" placeholder="Tối thiểu 6 ký tự"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
            <Input label="Mã lớp (tuỳ chọn)" placeholder="VD: CCD816"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              maxLength={6} />
            {error && <p className="text-[13px] text-[#ff4000] text-center">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? "Đang xử lý..." : "Đăng ký"}
            </Button>
          </form>
        </div>

        <p className="text-center text-[13px] text-[#6e6e6e] mt-6">
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-[#1c1c1c] font-[600] hover:underline">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

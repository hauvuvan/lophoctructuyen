"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError("Email hoặc mật khẩu không đúng.");
      setLoading(false);
    } else {
      window.location.href = "/";
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <h1 className="text-[32px] font-[600] text-[#1c1c1c] mb-2"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
            Đăng nhập
          </h1>
          <p className="text-[14px] text-[#6e6e6e]">Hệ thống Lớp học số</p>
        </div>

        <div className="bg-white rounded-[30px] p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Email" type="email" placeholder="ten@truong.edu.vn"
              value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            <Input label="Mật khẩu" type="password" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="text-[13px] text-[#ff4000] text-center">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>
        </div>

        <p className="text-center text-[13px] text-[#6e6e6e] mt-6">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="text-[#1c1c1c] font-[600] hover:underline">
            Đăng ký
          </Link>
        </p>
      </div>
    </div>
  );
}

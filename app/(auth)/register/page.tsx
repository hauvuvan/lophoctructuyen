"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";

type Role = "student" | "teacher";

export default function RegisterPage() {
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Student only
  const [classCode, setClassCode] = useState("");
  // Teacher only
  const [school, setSchool] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Mật khẩu tối thiểu 6 ký tự."); return; }
    setLoading(true);
    const supabase = createClient();

    if (role === "student") {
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
    } else {
      // Teacher: đăng ký tài khoản + gửi yêu cầu
      const { data, error: authError } = await supabase.auth.signUp({
        email, password,
        options: { data: { name, role: "teacher_pending" } },
      });
      if (authError) { setError(authError.message); setLoading(false); return; }
      if (data.user) {
        await fetch("/api/auth/teacher-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: data.user.id, fullName: name, school, subject, message }),
        });
      }
      setIsSuccess(true);
      setLoading(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4">
        <div className="w-full max-w-[420px] text-center">
          <div className="w-16 h-16 bg-[#fff8e6] border border-[#ffe082] rounded-full flex items-center justify-center text-[28px] mx-auto mb-5">⏳</div>
          <h1 className="text-[24px] font-[600] text-[#1c1c1c] mb-2" style={{ fontFamily: "var(--font-bricolage)" }}>
            Đơn đăng ký đã gửi!
          </h1>
          <p className="text-[14px] text-[#6e6e6e] mb-6">
            Yêu cầu đăng ký giáo viên của bạn đã được ghi nhận. Admin sẽ xem xét và phê duyệt trong thời gian sớm nhất.
          </p>
          <Link href="/login">
            <Button className="w-full">Về trang Đăng nhập</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px]">
        <div className="text-center mb-6">
          <Link href="/" className="text-[16px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
            Lớp học số
          </Link>
          <h1 className="text-[28px] font-[600] text-[#1c1c1c] mt-3"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.02em" }}>
            Tạo tài khoản
          </h1>
        </div>

        {/* Role selector */}
        <div className="bg-white rounded-[16px] p-1.5 flex gap-1.5 border border-[#ecebe8] mb-5">
          {([
            { value: "student", label: "🎓 Học sinh", desc: "Tham gia lớp học" },
            { value: "teacher", label: "👨‍🏫 Giáo viên", desc: "Quản lý lớp học" },
          ] as const).map(opt => (
            <button key={opt.value} type="button"
              onClick={() => setRole(opt.value)}
              className={`flex-1 py-2.5 px-3 rounded-[12px] text-left transition-all cursor-pointer ${role === opt.value ? "bg-[#1c1c1c] text-white" : "hover:bg-[#f1f1f1]"}`}>
              <p className="text-[13px] font-[600]">{opt.label}</p>
              <p className={`text-[11px] ${role === opt.value ? "text-white/70" : "text-[#6e6e6e]"}`}>{opt.desc}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-[24px] p-7 border border-[#ecebe8]" style={{ boxShadow: "var(--shadow-card)" }}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Họ và tên *" placeholder="Nguyễn Văn A"
              value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
            <Input label="Email *" type="email" placeholder="ten@truong.edu.vn"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input label="Mật khẩu *" type="password" placeholder="Tối thiểu 6 ký tự"
              value={password} onChange={(e) => setPassword(e.target.value)} required />

            {role === "student" && (
              <Input label="Mã lớp (tuỳ chọn)" placeholder="VD: CCD816"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                maxLength={6} />
            )}

            {role === "teacher" && (
              <>
                <div className="border-t border-[#f1f1f1] pt-4">
                  <p className="text-[12px] text-[#6e6e6e] mb-3">Thông tin này sẽ được Admin xét duyệt</p>
                  <div className="flex flex-col gap-3">
                    <Input label="Trường / Đơn vị công tác" placeholder="Trường THPT Nguyễn Du"
                      value={school} onChange={(e) => setSchool(e.target.value)} />
                    <Input label="Môn dạy" placeholder="Toán, Lý, Hóa..."
                      value={subject} onChange={(e) => setSubject(e.target.value)} />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-[600] text-[#1c1c1c]">Lý do đăng ký (tuỳ chọn)</label>
                      <textarea
                        value={message} onChange={(e) => setMessage(e.target.value)}
                        placeholder="Giới thiệu ngắn về bạn và mục đích sử dụng..."
                        rows={3}
                        className="w-full px-4 py-2.5 text-[14px] text-[#1c1c1c] border border-[#ecebe8] rounded-[10px] outline-none focus:border-[#1c1c1c] resize-none" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {error && <p className="text-[13px] text-[#ff4000] text-center">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? "Đang xử lý..." : role === "teacher" ? "Gửi đơn đăng ký" : "Đăng ký"}
            </Button>
          </form>
        </div>

        <p className="text-center text-[13px] text-[#6e6e6e] mt-5">
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-[#1c1c1c] font-[600] hover:underline">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

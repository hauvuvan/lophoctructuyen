import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function RootPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const role = user.user_metadata?.role as string | undefined;
    if (role === "teacher") redirect("/teacher");
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#ecebe8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[8px] bg-[#1c1c1c] flex items-center justify-center">
              <span className="text-white text-[13px]">📖</span>
            </div>
            <span className="text-[15px] font-[600] text-[#1c1c1c]"
              style={{ fontFamily: "var(--font-bricolage)" }}>
              Lớp học của thầy X
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center bg-[#1c1c1c] text-white text-[13px] font-[600] rounded-full px-4 py-2 hover:bg-black transition-colors"
          >
            Vào lớp học →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4 sm:px-6 py-20">
        <div className="max-w-xl w-full text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white border border-[#ecebe8] rounded-full px-4 py-1.5 mb-8"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <span className="w-2 h-2 bg-[#2e7d32] rounded-full animate-pulse" />
            <span className="text-[12px] font-[500] text-[#6e6e6e]">Hệ thống kiểm tra trực tuyến</span>
          </div>

          <h1
            className="text-[38px] sm:text-[52px] font-[600] text-[#1c1c1c] leading-[1.1] mb-5"
            style={{ fontFamily: "var(--font-bricolage)", letterSpacing: "-0.03em" }}
          >
            Chào mừng đến{" "}
            <span className="bg-gradient-to-r from-[#ff4000] to-[#ff8a50] bg-clip-text text-transparent">
              không gian học tập
            </span>{" "}
            của lớp
          </h1>

          <p className="text-[16px] text-[#6e6e6e] leading-relaxed mb-10 max-w-md mx-auto">
            Đây là nơi thầy tổ chức bài kiểm tra trực tuyến cho lớp học.
            Học sinh đăng nhập bằng tài khoản được thầy cấp để truy cập bài thi và xem kết quả.
          </p>

          {/* Login card */}
          <div className="bg-white border border-[#ecebe8] rounded-[24px] p-8 text-left"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.05)" }}>
            <p className="text-[13px] font-[600] text-[#6e6e6e] uppercase tracking-wider mb-5">
              Dành cho học sinh
            </p>
            <div className="space-y-3">
              <Link
                href="/login"
                className="flex items-center justify-between w-full bg-[#1c1c1c] text-white text-[15px] font-[600] rounded-[14px] px-5 py-4 hover:bg-black transition-all hover:scale-[1.01] active:scale-[0.99]"
                style={{ boxShadow: "0 4px 14px rgba(28,28,28,0.2)" }}
              >
                <span>Đăng nhập vào lớp học</span>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>

            <div className="mt-5 pt-5 border-t border-[#ecebe8] flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#fafafa] border border-[#ecebe8] flex items-center justify-center text-[14px] shrink-0 mt-0.5">
                💡
              </div>
              <p className="text-[13px] text-[#6e6e6e] leading-relaxed">
                Chưa có tài khoản? Liên hệ thầy trực tiếp tại lớp để được cấp tài khoản đăng nhập.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — student-focused */}
      <section className="bg-white border-t border-[#ecebe8] py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <p className="text-center text-[13px] font-[600] text-[#6e6e6e] uppercase tracking-wider mb-8">
            Cách sử dụng
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Nhận tài khoản",
                desc: "Thầy sẽ cấp tên đăng nhập và mật khẩu cho bạn tại lớp học.",
              },
              {
                step: "02",
                title: "Đăng nhập",
                desc: "Vào trang này, nhập thông tin đăng nhập để truy cập lớp học của bạn.",
              },
              {
                step: "03",
                title: "Làm bài & xem điểm",
                desc: "Chọn bài kiểm tra, làm bài trong thời gian quy định và xem điểm ngay sau khi nộp.",
              },
            ].map((s) => (
              <div key={s.step} className="flex gap-4 items-start">
                <div className="w-9 h-9 rounded-full bg-[#fafafa] border border-[#ecebe8] flex items-center justify-center text-[13px] font-[700] text-[#1c1c1c] shrink-0"
                  style={{ fontFamily: "var(--font-bricolage)" }}>
                  {s.step}
                </div>
                <div>
                  <p className="text-[14px] font-[600] text-[#1c1c1c] mb-1">{s.title}</p>
                  <p className="text-[13px] text-[#6e6e6e] leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#ecebe8] py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[13px] font-[600] text-[#1c1c1c]" style={{ fontFamily: "var(--font-bricolage)" }}>
            Lớp học của thầy X
          </p>
          <p className="text-[12px] text-[#6e6e6e]">
            Hệ thống kiểm tra trực tuyến — chỉ dành cho học sinh trong lớp
          </p>
        </div>
      </footer>
    </div>
  );
}

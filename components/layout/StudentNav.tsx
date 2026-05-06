"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props { userName: string; userRole: string; }

export default function StudentNav({ userName, userRole }: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="bg-white border-b border-[#ecebe8] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo + desktop links */}
        <div className="flex items-center gap-5">
          <Link href="/dashboard" className="text-[16px] font-[600] text-[#1c1c1c]"
            style={{ fontFamily: "var(--font-bricolage)" }}>
            Lớp học số
          </Link>
          <Link href="/history"
            className="hidden sm:block text-[13px] font-[500] text-[#6e6e6e] hover:text-[#1c1c1c]">
            Lịch sử
          </Link>
        </div>

        {/* Desktop right */}
        <div className="hidden sm:flex items-center gap-4">
          {userRole === "teacher" && (
            <Link href="/teacher"
              className="text-[13px] font-[600] text-[#ff4000] hover:underline">
              Quản trị
            </Link>
          )}
          <span className="text-[13px] text-[#6e6e6e]">{userName}</span>
          <button onClick={signOut}
            className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer">
            Đăng xuất
          </button>
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu"
          className="sm:hidden flex flex-col justify-center gap-1.5 w-8 h-8 cursor-pointer">
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="sm:hidden border-t border-[#ecebe8] bg-white px-4 py-3 flex flex-col gap-1">
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}
            className="px-3 py-2.5 rounded-[10px] text-[14px] font-[500] text-[#6e6e6e] hover:bg-[#f1f1f1] hover:text-[#1c1c1c]">
            Trang chủ
          </Link>
          <Link href="/history" onClick={() => setMenuOpen(false)}
            className="px-3 py-2.5 rounded-[10px] text-[14px] font-[500] text-[#6e6e6e] hover:bg-[#f1f1f1] hover:text-[#1c1c1c]">
            Lịch sử
          </Link>
          {userRole === "teacher" && (
            <Link href="/teacher" onClick={() => setMenuOpen(false)}
              className="px-3 py-2.5 rounded-[10px] text-[14px] font-[600] text-[#ff4000]">
              Quản trị
            </Link>
          )}
          <div className="border-t border-[#f1f1f1] mt-2 pt-2 flex items-center justify-between">
            <span className="text-[13px] text-[#6e6e6e]">{userName}</span>
            <button onClick={signOut}
              className="text-[13px] font-[600] text-[#ff4000] cursor-pointer">
              Đăng xuất
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

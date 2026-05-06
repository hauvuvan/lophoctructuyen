"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

const NAV = [
  { href: "/teacher", label: "Tổng quan" },
  { href: "/teacher/exams", label: "Đề thi" },
  { href: "/teacher/classes", label: "Lớp học" },
  { href: "/teacher/sessions", label: "Bài kiểm tra" },
  { href: "/teacher/accounts", label: "Tài khoản" },
];

export default function TeacherNav({ userName }: { userName: string }) {
  const pathname = usePathname();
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
        {/* Logo + desktop nav */}
        <div className="flex items-center gap-1">
          <Link href="/teacher" className="text-[16px] font-[600] text-[#1c1c1c] mr-3"
            style={{ fontFamily: "var(--font-bricolage)" }}>
            Lớp học số
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {NAV.map(({ href, label }) => {
              const active = href === "/teacher" ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={href}
                  className={`px-3 py-1.5 rounded-full text-[13px] font-[500] transition-colors ${
                    active ? "bg-[#1c1c1c] text-white" : "text-[#6e6e6e] hover:text-[#1c1c1c]"
                  }`}>
                  {label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-4">
          <span className="text-[13px] text-[#6e6e6e]">{userName}</span>
          <button onClick={signOut}
            className="text-[13px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] cursor-pointer">
            Đăng xuất
          </button>
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu"
          className="md:hidden flex flex-col justify-center gap-1.5 w-8 h-8 cursor-pointer">
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 bg-[#1c1c1c] transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#ecebe8] bg-white px-4 py-3 flex flex-col gap-1">
          {NAV.map(({ href, label }) => {
            const active = href === "/teacher" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                className={`px-3 py-2.5 rounded-[10px] text-[14px] font-[500] transition-colors ${
                  active ? "bg-[#1c1c1c] text-white" : "text-[#6e6e6e] hover:bg-[#f1f1f1] hover:text-[#1c1c1c]"
                }`}>
                {label}
              </Link>
            );
          })}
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

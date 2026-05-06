"use client";

import { useEffect, useState } from "react";
import type { ToastType } from "@/lib/toast";

interface ToastItem { id: number; message: string; type: ToastType; }

const icons: Record<ToastType, string> = {
  success: "✓",
  error: "✕",
  info: "i",
};

const styles: Record<ToastType, string> = {
  success: "bg-[#1c1c1c] text-white",
  error: "bg-[#ff4000] text-white",
  info: "bg-white text-[#1c1c1c] border border-[#ecebe8]",
};

export default function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    function handle(e: Event) {
      const { message, type } = (e as CustomEvent).detail;
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    }
    window.addEventListener("app:toast", handle);
    return () => window.removeEventListener("app:toast", handle);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-[14px] shadow-lg text-[13px] font-[600] min-w-[240px] max-w-[320px] pointer-events-auto animate-in ${styles[t.type]}`}
          style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.15)" }}>
          <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-[700] bg-white/20">
            {icons[t.type]}
          </span>
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
            className="flex-shrink-0 opacity-60 hover:opacity-100 cursor-pointer text-[16px] leading-none">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

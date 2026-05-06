"use client";

import { useEffect } from "react";
import Button from "./Button";

interface Props {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open, title, description, confirmLabel = "Xác nhận",
  danger = false, loading = false, onConfirm, onCancel,
}: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape" && open) onCancel(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onCancel} />
      {/* Dialog */}
      <div className="relative bg-white rounded-[24px] p-6 w-full max-w-sm shadow-2xl">
        <h2 className="text-[18px] font-[600] text-[#1c1c1c] mb-2"
          style={{ fontFamily: "var(--font-bricolage)" }}>
          {title}
        </h2>
        {description && (
          <p className="text-[14px] text-[#6e6e6e] mb-6">{description}</p>
        )}
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={loading}>
            Hủy
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
            disabled={loading}>
            {loading ? "Đang xử lý..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

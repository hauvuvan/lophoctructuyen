"use client";

import { useEffect, useState, useCallback } from "react";

interface TimerProps {
  totalSeconds: number;
  onExpire: () => void;
  onTick?: (remaining: number) => void;
}

export default function Timer({ totalSeconds, onExpire, onTick }: TimerProps) {
  const [remaining, setRemaining] = useState(totalSeconds);

  const handleExpire = useCallback(onExpire, []);

  useEffect(() => {
    if (remaining <= 0) {
      handleExpire();
      return;
    }
    const timer = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        onTick?.(next);
        if (next <= 0) {
          clearInterval(timer);
          handleExpire();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const isUrgent = remaining <= 300;

  return (
    <div
      className={`text-center rounded-[16px] px-4 py-3 transition-colors ${
        isUrgent ? "bg-[#ffecea]" : "bg-[#f1f1f1]"
      }`}
    >
      <p className="text-[11px] font-[600] text-[#6e6e6e] uppercase tracking-wider mb-1">
        Thời gian còn lại
      </p>
      <p
        className={`text-[32px] font-[600] tabular-nums font-[family-name:var(--font-bricolage)] ${
          isUrgent ? "text-[#ff4000]" : "text-[#1c1c1c]"
        }`}
      >
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </p>
    </div>
  );
}

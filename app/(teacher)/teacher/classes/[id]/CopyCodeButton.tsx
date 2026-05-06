"use client";

import { useState } from "react";

export default function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button onClick={copy}
      className="text-[12px] font-[600] text-[#6e6e6e] hover:text-[#1c1c1c] transition-colors cursor-pointer">
      {copied ? "Đã sao chép!" : "Sao chép"}
    </button>
  );
}

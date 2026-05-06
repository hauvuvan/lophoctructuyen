"use client";

import { useState } from "react";

interface PDFEmbedProps {
  fileId: string;
}

export default function PDFEmbed({ fileId }: PDFEmbedProps) {
  const [loading, setLoading] = useState(true);
  const embedUrl = `https://drive.google.com/file/d/${fileId}/preview`;

  return (
    <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#f1f1f1]">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f1f1f1] z-10">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#1c1c1c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-[13px] text-[#6e6e6e]">Đang tải đề thi...</p>
          </div>
        </div>
      )}
      <iframe
        src={embedUrl}
        className="w-full h-full border-0"
        onLoad={() => setLoading(false)}
        allow="autoplay"
        title="Đề thi"
      />
    </div>
  );
}

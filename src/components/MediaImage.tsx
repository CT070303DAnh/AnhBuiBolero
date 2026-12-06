"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fallbackText?: string;
}

export default function MediaImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  priority = false,
  fallbackText = "Không tải được hình ảnh",
}: MediaImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = (src || "").trim();
  const hasError = !trimmed || failedSrc === trimmed;

  if (hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated/90 p-4 text-center text-muted">
        <ImageOff className="h-6 w-6 text-gold/50" />
        <span className="text-[11px] uppercase tracking-[0.16em]">
          {fallbackText}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={trimmed}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedSrc(trimmed)}
      className={className}
    />
  );
}


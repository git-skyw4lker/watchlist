"use client";

import { useState } from "react";
import Image from "next/image";
import { Film } from "lucide-react";
import { getTmdbPosterUrl } from "@/lib/utils";

interface PosterImageProps {
  posterPath: string | null | undefined;
  title: string;
  size?: "w185" | "w342" | "w500" | "w780";
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function PosterImage({
  posterPath,
  title,
  size = "w500",
  className = "",
  priority = false,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px",
}: PosterImageProps) {
  const [failed, setFailed] = useState(false);
  const url = getTmdbPosterUrl(posterPath, size);

  if (!url || failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-4 text-center select-none ${className}`}
        style={{
          backgroundColor: "var(--bg-surface)",
          color: "var(--text-muted)",
        }}
      >
        <Film className="h-8 w-8 mb-2 opacity-40" />
        <span className="text-xs font-medium line-clamp-3 leading-snug opacity-75">
          {title}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={url}
      alt={`${title} poster`}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

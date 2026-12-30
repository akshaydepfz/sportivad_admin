"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";

type ListingCoverImageProps = {
  src: string;
  alt: string;
  className?: string;
};

export function ListingCoverImage({
  src,
  alt,
  className = "w-10 h-8",
}: ListingCoverImageProps) {
  const [failed, setFailed] = useState(false);
  const url = src?.trim();

  if (!url || failed) {
    return (
      <span
        className={`${className} rounded-sm border border-border bg-surface-subtle text-muted-text flex items-center justify-center shrink-0`}
        aria-hidden
      >
        <ImageIcon className="w-4 h-4" />
      </span>
    );
  }

  return (
    // Native img so partner S3/CloudFront URLs work without Next image remotePatterns churn.
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`${className} rounded-sm object-cover border border-border shrink-0`}
    />
  );
}
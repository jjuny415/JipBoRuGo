"use client";

// Page: Layout-3~7 — 투어 이미지 (외부 URL 허용)

import Image from "next/image";

interface TourImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function TourImage({
  src,
  alt,
  fill = true,
  className,
  sizes,
  priority,
}: TourImageProps) {
  const external = /^https?:\/\//i.test(src);

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized={external}
    />
  );
}

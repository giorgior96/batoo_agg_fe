"use client";

/* eslint-disable @next/next/no-img-element */
import { Sailboat } from "lucide-react";
import { useState } from "react";
import { apiAssetUrl } from "@/lib/api/client";

export function BoatImage({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = apiAssetUrl(src);

  if (!resolvedSrc || failed) {
    return (
      <div className={className ? `${className} boat-image-fallback` : "boat-image-fallback"} aria-label="Immagine non disponibile">
        <Sailboat size={34} strokeWidth={1.8} aria-hidden="true" />
      </div>
    );
  }

  return <img className={className ? `${className} boat-image` : "boat-image"} src={resolvedSrc} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

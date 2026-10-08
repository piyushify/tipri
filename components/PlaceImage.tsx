"use client";

import { useState } from "react";
import { demoImageCandidates } from "@/lib/demoImages";

type PlaceImageProps = {
  src?: string | null;
  alt: string;
  sizes?: string;
  className?: string;
  name?: string | null;
  type?: string | null;
  cuisine?: string | null;
  food?: string | null;
  /** Unique key of the place (OSM key) so each place gets its own photo. */
  seed?: string | number | null;
};

/**
 * Fills its (relatively positioned) parent. Order of preference:
 * real photo -> demo photo matching the kind of place -> next photo in that pool.
 */
export default function PlaceImage({
  src,
  alt,
  className = "",
  name,
  type,
  cuisine,
  food,
  seed,
}: PlaceImageProps) {
  const [stage, setStage] = useState(0);
  const sources = [
    ...(src ? [src] : []),
    ...demoImageCandidates({ name: name ?? alt, type, cuisine, food, seed }),
  ];
  const current = sources[Math.min(stage, sources.length - 1)];

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setStage((value) => Math.min(value + 1, sources.length - 1))}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

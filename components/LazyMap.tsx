"use client";

import dynamic from "next/dynamic";

// MapLibre + deck.gl are large and only run in the browser, so they load
// after the page is already usable instead of blocking it.
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-ink/10" aria-hidden />,
});

export default Map;

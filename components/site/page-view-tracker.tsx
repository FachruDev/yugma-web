"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Sends one lightweight, cookie-free beacon per page view. Honors Do Not Track. */
export function PageViewTracker() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    // Only the landing page carries the external referrer; later views are internal navigations.
    const referrer = first.current ? document.referrer : "";
    first.current = false;
    const body = JSON.stringify({ path: pathname, referrer });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    }
  }, [pathname]);

  return null;
}

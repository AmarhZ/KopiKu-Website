"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Memuat ulang data halaman secara berkala selama tab terlihat. */
export function AutoRefresh({ detik = 30 }: { detik?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, detik * 1000);
    return () => clearInterval(t);
  }, [router, detik]);
  return null;
}

"use client";

import { usePathname } from "next/navigation";
import { PointerTrails } from "./PointerTrails";

export function SiteTrails() {
  return usePathname().startsWith("/admin") ? null : <PointerTrails />;
}

"use client";

import { usePathname } from "next/navigation";
import { hidesSiteChrome } from "@/lib/intro";
import { PointerTrails } from "./PointerTrails";

export function SiteTrails() {
  return hidesSiteChrome(usePathname()) ? null : <PointerTrails />;
}

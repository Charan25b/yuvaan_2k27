"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { cursorFor, imageOf } from "./cursorThemes";
import { PointerTrails } from "./PointerTrails";

export function SiteTrails() {
  const theme = cursorFor(usePathname());

  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const native = theme.art.replace('width="48" height="48"', `width="${theme.size}" height="${theme.size}"`);
    const [x, y] = theme.hotspot.map((at) => Math.round(at * theme.size / 48));
    root.style.setProperty("--page-cursor", `${imageOf({ ...theme, art: native })} ${x} ${y}`);
    root.dataset.cursor = theme.id;
    return () => {
      root.style.removeProperty("--page-cursor");
      delete root.dataset.cursor;
    };
  }, [theme]);

  return theme && <PointerTrails key={theme.id} theme={theme} image={imageOf(theme)} />;
}

import { getImageProps } from "next/image";
import { REVEAL_AT } from "@/lib/reveal";
import type { HeroImage } from "@/lib/data/heroImages";

export function preloadHome(images: HeroImage[]) {
  if (Date.now() < REVEAL_AT) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) return;
  for (const { src, width, height } of images) {
    const { props } = getImageProps({ src, width, height, alt: "", quality: 60, sizes: "(max-width: 680px) 48vw, 32vw" });
    const image = new Image();
    image.fetchPriority = "low";
    if (props.sizes) image.sizes = props.sizes;
    if (props.srcSet) image.srcset = props.srcSet;
    image.src = props.src;
  }
}

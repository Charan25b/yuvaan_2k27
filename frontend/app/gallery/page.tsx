import type { Metadata } from "next";
import { Cardo, EB_Garamond } from "next/font/google";
import { GalleryExperience } from "./GalleryExperience";

const title = Cardo({ preload: false, weight: ["400", "700"], subsets: ["latin"], variable: "--font-cardo", display: "swap" });
const text = EB_Garamond({ preload: false, weight: ["400", "500"], subsets: ["latin"], variable: "--font-garamond", display: "swap" });

export const metadata: Metadata = {
  title: "Gallery | Yuvaan 2027",
  description: "Photographs from Yuvaan 2025, Yuvaan 2023, Entropy and the IIIT Guwahati campus.",
};

export default function GalleryPage() {
  return <GalleryExperience fonts={`${title.variable} ${text.variable}`} />;
}

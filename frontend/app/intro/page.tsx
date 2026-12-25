import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { IntroExperience } from "./IntroExperience";

const grotesk = Space_Grotesk({ preload: false, weight: ["500", "700"], subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = { robots: { index: false } };

export default function IntroPage() {
  return <IntroExperience fontClass={grotesk.variable} />;
}

import type { Metadata } from "next";
import { Bodoni_Moda, Dela_Gothic_One, Noto_Serif, Shippori_Mincho_B1 } from "next/font/google";
import { TeamCommand } from "./TeamCommand";

const title = Noto_Serif({ preload: false, subsets: ["latin"], axes: ["wdth"], variable: "--font-command", display: "swap" });
const mincho = Shippori_Mincho_B1({ weight: "800", preload: false, variable: "--font-mincho", display: "swap" });
const block = Dela_Gothic_One({ weight: "400", preload: false, variable: "--font-block", display: "swap" });
const opera = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], preload: false, variable: "--font-opera", display: "swap" });

export const metadata: Metadata = {
  title: "Team | Yuvaan 2027",
  description: "The people and teams running Yuvaan 2027.",
};

export default function TeamPage() {
  return <TeamCommand fonts={[title, mincho, block, opera].map((font) => font.variable).join(" ")} />;
}

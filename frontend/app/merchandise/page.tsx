import type { Metadata } from "next";
import { Cinzel, Fredoka } from "next/font/google";
import { MerchStore } from "./MerchStore";

const cinzel = Cinzel({ preload: false, subsets: ["latin"], variable: "--font-cinzel", display: "swap" });
const fredoka = Fredoka({ preload: false, subsets: ["latin"], variable: "--font-fredoka", display: "swap" });

export const metadata: Metadata = {
  title: "Merchandise | Yuvaan 2027",
  description: "Official Yuvaan 2027 merchandise.",
};

export default function MerchandisePage() {
  return <MerchStore fonts={`${cinzel.variable} ${fredoka.variable}`} />;
}

import type { Metadata } from "next";
import { Cinzel } from "next/font/google";
import { Doom } from "./Doom";

const cinzel = Cinzel({ preload: false, subsets: ["latin"], variable: "--font-cinzel", display: "swap" });

export const metadata: Metadata = { title: "Doom sees through it all", robots: { index: false } };

export default function DoomPage() {
  return <Doom fontClass={cinzel.variable} />;
}

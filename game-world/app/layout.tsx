import type { Metadata } from "next";
import "./globals.css";
import "./pages.css";

export const metadata: Metadata = {
  title: "Yuvaan 2027 | The Game World",
  description:
    "Play browser games, compete with your faction and unlock campus quests at IIIT Guwahati’s Yuvaan 2027.",
  icons: { icon: "/favicon.svg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

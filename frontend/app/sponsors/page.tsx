import type { Metadata } from "next";
import { SponsorsExperience } from "./SponsorsExperience";

export const metadata: Metadata = {
  title: "Sponsors | Yuvaan 2027",
  description: "The sponsors and partners behind Yuvaan 2027.",
};

export default function SponsorsPage() {
  return <SponsorsExperience />;
}

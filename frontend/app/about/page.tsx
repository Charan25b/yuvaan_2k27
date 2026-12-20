import type { Metadata } from "next";
import AboutExperience from "./AboutExperience";

export const metadata: Metadata = {
  title: "About Yuvaan | The Sound Room",
  description: "An interactive music studio. Discover the culture, creativity and community behind Yuvaan at IIIT Guwahati.",
};

export default function AboutPage() {
  return <AboutExperience />;
}

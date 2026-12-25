import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { ContactExperience } from "./ContactExperience";

const archivo = Archivo({ preload: false, subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  title: "Contact | Yuvaan 2027",
  description: "Email, call or write to the Yuvaan 2027 team at IIIT Guwahati.",
};

export default function ContactPage() {
  return <ContactExperience font={archivo.variable} />;
}

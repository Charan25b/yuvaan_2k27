import type { Metadata } from "next";
import { VerifyPanel } from "./VerifyPanel";

export const metadata: Metadata = { title: "Confirm email | Yuvaan 2027", robots: { index: false }, referrer: "same-origin" };

export default function Page() {
  return <VerifyPanel />;
}

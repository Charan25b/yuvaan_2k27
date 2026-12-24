import type { Metadata } from "next";
import { ResetPanel } from "./ResetPanel";

export const metadata: Metadata = { title: "New password | Yuvaan 2027", robots: { index: false }, referrer: "same-origin" };

export default function Page() {
  return <ResetPanel />;
}

import type { Metadata } from "next";
import { AccountPanel } from "./AccountPanel";

export const metadata: Metadata = { title: "Your account | Yuvaan 2027", robots: { index: false }, referrer: "same-origin" };

export default function Page() {
  return <AccountPanel />;
}

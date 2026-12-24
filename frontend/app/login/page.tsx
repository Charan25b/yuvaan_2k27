import type { Metadata } from "next";
import { LoginPanel } from "./LoginPanel";

export const metadata: Metadata = { title: "Log in | Yuvaan 2027", robots: { index: false }, referrer: "same-origin" };

export default function Page() {
  return <LoginPanel />;
}

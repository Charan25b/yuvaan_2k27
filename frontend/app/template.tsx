import { ViewTransition, type ReactNode } from "react";
import { PageMotion } from "@/components/effects/PageMotion";

const route = { "nav-forward": "page page-next", "nav-back": "page page-back", default: "page" };

export default function PageTemplate({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none" enter={route} exit={route}>
      <PageMotion>{children}</PageMotion>
    </ViewTransition>
  );
}

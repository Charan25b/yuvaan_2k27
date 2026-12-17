import { ViewTransition, type ReactNode } from "react";

export default function PageTemplate({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none" enter="page" exit="page">
      <div className="page-content">{children}</div>
    </ViewTransition>
  );
}

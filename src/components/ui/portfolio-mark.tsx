import type { ReactNode } from "react";

export function PortfolioMark({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-foreground dark:bg-background"
    >
      {children}
    </span>
  );
}

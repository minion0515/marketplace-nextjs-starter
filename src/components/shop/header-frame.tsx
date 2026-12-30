"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const overlay = pathname === "/shop";

  return (
    <header
      className={cn(
        "z-30 w-full border-b backdrop-blur-md",
        overlay
          ? "absolute inset-x-0 top-0 border-white/10 bg-[oklch(0.16_0.04_265_/_0.45)]"
          : "sticky top-0 border-border bg-background/90",
      )}
    >
      {children}
    </header>
  );
}

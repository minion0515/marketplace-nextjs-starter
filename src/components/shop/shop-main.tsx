"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function ShopMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/shop";

  return (
    <main
      className={cn(
        "flex w-full flex-1 flex-col",
        isHome ? "" : "mx-auto max-w-6xl px-4 py-8",
      )}
    >
      {children}
    </main>
  );
}

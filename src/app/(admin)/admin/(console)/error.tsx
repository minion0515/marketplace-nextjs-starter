"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border p-6">
      <h1 className="text-xl font-semibold">Dashboard error</h1>
      <p className="text-sm text-muted-foreground">
        This administration page could not be loaded.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}

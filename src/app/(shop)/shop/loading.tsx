export default function ShopLoading() {
  return (
    <div className="space-y-4" aria-live="polite" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <p className="text-sm text-muted-foreground">Loading storefront...</p>
    </div>
  );
}

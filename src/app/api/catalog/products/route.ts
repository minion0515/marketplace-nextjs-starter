import { json, options } from "@/lib/api";
import { listProducts } from "@/lib/catalog";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const products = await listProducts({
    q: url.searchParams.get("q") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
    featured: url.searchParams.get("featured") === "true",
  });
  return json(request, { products, count: products.length });
}

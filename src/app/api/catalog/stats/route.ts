import { json, options } from "@/lib/api";
import { getCatalogStats } from "@/lib/catalog";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const stats = await getCatalogStats();
  return json(request, { stats });
}

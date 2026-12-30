import { json, options } from "@/lib/api";
import { listCategories } from "@/lib/catalog";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const categories = await listCategories();
  return json(request, { categories });
}

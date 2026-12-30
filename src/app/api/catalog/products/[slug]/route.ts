import { apiError, json, options } from "@/lib/api";
import { getProductBySlug, listRelatedProducts } from "@/lib/catalog";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return apiError(request, "Product not found.", 404);
  }
  const related = await listRelatedProducts(product.categorySlug, product.slug);
  return json(request, { product, related });
}

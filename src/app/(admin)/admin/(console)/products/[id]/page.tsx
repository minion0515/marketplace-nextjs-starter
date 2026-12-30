import { notFound, redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageIntro } from "@/components/page-states";
import { requireDashboardUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { getAdminProduct, listCategoriesForAdmin, listSellersForAdmin } from "@/lib/admin";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("products.manage") ||
    user.permissions.includes("seller.own");
  if (!allowed) redirect("/admin/dashboard");

  const { id } = await params;
  const [product, categories, sellers] = await Promise.all([
    getAdminProduct(user, id),
    listCategoriesForAdmin(),
    listSellersForAdmin(),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageIntro title={product.name} description="Update listing details, price, and stock." />
      <ProductForm
        product={product}
        categories={categories}
        sellers={sellers}
        staff={isStaff(user.roles)}
        defaultSellerId={user.sellerId}
      />
    </div>
  );
}

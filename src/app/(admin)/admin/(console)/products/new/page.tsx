import { redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageIntro } from "@/components/page-states";
import { requireDashboardUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { listCategoriesForAdmin, listSellersForAdmin } from "@/lib/admin";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const user = await requireDashboardUser();
  const allowed =
    user.roles.includes("super_admin") ||
    user.permissions.includes("products.manage") ||
    user.permissions.includes("seller.own");
  if (!allowed) redirect("/admin/dashboard");

  const [categories, sellers] = await Promise.all([
    listCategoriesForAdmin(),
    listSellersForAdmin(),
  ]);

  return (
    <div className="space-y-6">
      <PageIntro title="New product" description="Add a catalog listing and opening stock." />
      <ProductForm
        categories={categories}
        sellers={sellers}
        staff={isStaff(user.roles)}
        defaultSellerId={user.sellerId}
      />
    </div>
  );
}

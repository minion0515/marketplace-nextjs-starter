import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveProductAction } from "@/lib/admin-actions";

type ProductFormProps = {
  product?: {
    id: string;
    name: string;
    sku: string;
    description: string | null;
    status: string;
    base_price: string;
    compare_at_price: string | null;
    image_url: string | null;
    featured: boolean;
    category_id: string | null;
    seller_id: string;
    stock: number;
  };
  categories: { id: string; name: string }[];
  sellers: { id: string; store_name: string | null }[];
  staff: boolean;
  defaultSellerId?: string | null;
};

export function ProductForm({
  product,
  categories,
  sellers,
  staff,
  defaultSellerId,
}: ProductFormProps) {
  return (
    <form action={saveProductAction} className="grid max-w-2xl gap-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={product?.name ?? ""} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={product?.status ?? "active"}
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description ?? ""}
          className="min-h-28 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="basePrice">Price</Label>
          <Input
            id="basePrice"
            name="basePrice"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.base_price ?? ""}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="compareAtPrice">Compare at</Label>
          <Input
            id="compareAtPrice"
            name="compareAtPrice"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.compare_at_price ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock">Stock</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            defaultValue={product?.stock ?? 0}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="categoryId">Category</Label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={product?.category_id ?? ""}
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        {staff ? (
          <div className="space-y-2">
            <Label htmlFor="sellerId">Seller</Label>
            <select
              id="sellerId"
              name="sellerId"
              defaultValue={product?.seller_id ?? defaultSellerId ?? ""}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              {sellers.map((seller) => (
                <option key={seller.id} value={seller.id}>
                  {seller.store_name || seller.id}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <input type="hidden" name="sellerId" value={defaultSellerId ?? ""} />
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL</Label>
        <Input id="imageUrl" name="imageUrl" defaultValue={product?.image_url ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
        Featured on the storefront
      </label>
      <Button type="submit">{product ? "Save product" : "Create product"}</Button>
    </form>
  );
}

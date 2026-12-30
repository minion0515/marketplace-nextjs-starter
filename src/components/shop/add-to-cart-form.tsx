import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addToCartAction } from "@/lib/shop-actions";

export function AddToCartForm({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  if (stock < 1) {
    return <p className="text-sm text-muted-foreground">This item is currently out of stock.</p>;
  }

  return (
    <form action={addToCartAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="productId" value={productId} />
      <label className="space-y-1 text-sm">
        <span className="text-muted-foreground">Quantity</span>
        <Input
          type="number"
          name="quantity"
          min={1}
          max={stock}
          defaultValue={1}
          className="w-24"
        />
      </label>
      <Button type="submit">Add to cart</Button>
    </form>
  );
}

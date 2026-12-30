import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requirePermission } from "@/lib/auth/session";
import { getCheckoutSettings } from "@/lib/settings";
import { updateSettingsAction } from "@/lib/admin-actions";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  await requirePermission("settings.manage");
  const settings = await getCheckoutSettings();

  return (
    <div className="space-y-6">
      <PageIntro
        title="Settings"
        description="Checkout pricing used by the storefront cart and order totals."
      />
      <form action={updateSettingsAction} className="grid max-w-md gap-4">
        <div className="space-y-2">
          <Label htmlFor="shippingFlat">Flat shipping</Label>
          <Input
            id="shippingFlat"
            name="shippingFlat"
            type="number"
            step="0.01"
            defaultValue={settings.shippingFlat}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxRate">Tax rate</Label>
          <Input
            id="taxRate"
            name="taxRate"
            type="number"
            step="0.01"
            defaultValue={settings.taxRate}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="freeShippingMinimum">Free shipping minimum</Label>
          <Input
            id="freeShippingMinimum"
            name="freeShippingMinimum"
            type="number"
            step="0.01"
            defaultValue={settings.freeShippingMinimum}
          />
        </div>
        <Button type="submit">Save settings</Button>
      </form>
    </div>
  );
}

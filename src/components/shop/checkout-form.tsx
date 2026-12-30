"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { placeOrderAction, type ActionState } from "@/lib/shop-actions";

const initialState: ActionState = {};

type Address = {
  full_name: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postal_code: string;
  country: string;
  phone: string | null;
} | null;

export function CheckoutForm({ address }: { address: Address }) {
  const [state, formAction, pending] = useActionState(placeOrderAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" defaultValue={address?.full_name ?? ""} required />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="line1">Address</Label>
          <Input id="line1" name="line1" defaultValue={address?.line1 ?? ""} required />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="line2">Apartment, suite, etc.</Label>
          <Input id="line2" name="line2" defaultValue={address?.line2 ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={address?.city ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="region">State / region</Label>
          <Input id="region" name="region" defaultValue={address?.region ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="postalCode">Postal code</Label>
          <Input id="postalCode" name="postalCode" defaultValue={address?.postal_code ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" name="country" defaultValue={address?.country ?? "US"} required />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={address?.phone ?? ""} />
        </div>
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Placing order..." : "Pay and place order"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Demo checkout records a paid order immediately. No card details are collected.
      </p>
    </form>
  );
}

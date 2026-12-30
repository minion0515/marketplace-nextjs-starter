import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="Shipping"
        description="Marketlane charges a flat shipping rate, with free shipping on larger orders."
      />
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Standard shipping is $8.00 for orders under $75.</li>
        <li>Orders of $75 or more ship free.</li>
        <li>Sales tax is calculated at checkout from the current site tax rate.</li>
        <li>Each seller fulfills the items they listed. Tracking updates appear on the order page as status changes.</li>
      </ul>
    </div>
  );
}

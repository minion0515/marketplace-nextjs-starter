import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="Terms"
        description="These terms cover accounts, listings, checkout, and seller fulfillment on Marketlane."
      />
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Checkout requires a customer account.</li>
        <li>Prices, tax, and shipping are shown before an order is placed.</li>
        <li>Demo checkout records a paid order for local development.</li>
        <li>Sellers are responsible for accurate listings and available stock.</li>
        <li>Marketplace staff may suspend accounts that violate these terms.</li>
      </ul>
    </div>
  );
}

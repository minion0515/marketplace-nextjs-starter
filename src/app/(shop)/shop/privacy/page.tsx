import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="Privacy"
        description="Customer records stay private and are used only to operate the marketplace."
      />
      <p className="text-sm leading-6 text-muted-foreground">
        Account details, shipping addresses, carts, and order history are stored in
        PostgreSQL and loaded on the server. A signed-in shopper can view only their
        own orders. Sellers can view only the orders that include their products.
        Session cookies are HTTP-only and expire after 14 days.
      </p>
    </div>
  );
}

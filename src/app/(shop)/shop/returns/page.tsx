import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Returns" };

export default function ReturnsPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="Returns"
        description="Unused items can be returned within 30 days of delivery."
      />
      <p className="text-sm leading-6 text-muted-foreground">
        Contact support with your order number to start a return. After the return is
        received, the order can be marked refunded and inventory restocked by
        marketplace staff. Opened beauty products and personalized goods are not
        eligible unless they arrived damaged.
      </p>
    </div>
  );
}

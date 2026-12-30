import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <PageIntro
        title="Contact"
        description="Reach the Marketlane support desk for account, shipping, and order questions."
      />
      <div className="space-y-2 rounded-xl border p-4 text-sm">
        <p>Email: support@marketlane.local</p>
        <p>Hours: Monday to Friday, 9:00–17:00 Pacific Time</p>
        <p>Orders: include your order number, such as ML-59111540, in the subject line.</p>
      </div>
      <p className="text-sm text-muted-foreground">
        This marketplace does not include order chat or seller messaging. Use this
        contact page for support instead.
      </p>
    </div>
  );
}

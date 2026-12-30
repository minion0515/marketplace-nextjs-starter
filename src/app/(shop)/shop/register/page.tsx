import { AuthForm } from "@/components/auth/auth-form";
import { ConfigNotice } from "@/components/config-notice";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Create account",
};

export default function ShopRegisterPage() {
  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <ConfigNotice />
      <Card>
        <CardHeader>
          <CardTitle>Create a customer account</CardTitle>
          <CardDescription>
            Registration assigns the customer role. Checkout requires a signed-in
            account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm mode="signup" submitLabel="Create account" />
        </CardContent>
      </Card>
    </div>
  );
}

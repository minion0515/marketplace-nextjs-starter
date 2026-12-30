import { AuthForm } from "@/components/auth/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Sign in",
};

export default async function ShopLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Customer sign in</CardTitle>
          <CardDescription>
            Sign in to manage your account, addresses, and orders.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <AuthForm
            mode="signin"
            nextPath={params.next}
            submitLabel="Sign in"
          />
          <p className="text-xs text-muted-foreground">
            Demo customer: customer@marketlane.local / Customer123!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

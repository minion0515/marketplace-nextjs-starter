import { AuthForm } from "@/components/auth/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = {
  title: "Admin sign in",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Dashboard sign in</CardTitle>
            <CardDescription>
              Staff and approved sellers sign in here. Customer accounts cannot
              open the administration area.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {params.error === "suspended" ? (
              <p className="text-sm text-destructive">
                This account is not active.
              </p>
            ) : null}
            <AuthForm
              mode="signin"
              nextPath={params.next || "/admin/dashboard"}
              submitLabel="Sign in to dashboard"
              showAccountLinks={false}
            />
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>Admin: admin@marketlane.local / Admin123!</p>
              <p>Seller: seller@marketlane.local / Seller123!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

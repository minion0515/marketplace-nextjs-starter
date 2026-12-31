import { headers } from "next/headers";
import { PageIntro } from "@/components/page-states";

export const metadata = { title: "Headless API" };

const endpoints = [
  ["GET", "/api", "API index and endpoint map"],
  ["GET", "/api/catalog/products", "List products with q, category, sort, featured"],
  ["GET", "/api/catalog/products/:slug", "Product detail and related items"],
  ["GET", "/api/catalog/categories", "Category list"],
  ["GET", "/api/catalog/stats", "Catalog totals"],
  ["GET", "/api/hero", "Active homepage slides"],
  ["POST", "/api/auth/login", "Sign in and set the session cookie"],
  ["POST", "/api/auth/register", "Create a customer account"],
  ["POST", "/api/auth/logout", "End the session"],
  ["GET", "/api/auth/me", "Current signed-in user"],
  ["GET", "/api/cart", "Read the cart"],
  ["POST", "/api/cart", "Add a product { productId, quantity }"],
  ["PATCH", "/api/cart/:itemId", "Update quantity"],
  ["DELETE", "/api/cart/:itemId", "Remove a cart item"],
  ["POST", "/api/checkout", "Place an order from the cart"],
  ["GET", "/api/orders", "Order history"],
  ["GET", "/api/orders/:id", "Order detail"],
];

export default async function DevelopersPage() {
  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    "localhost:3000";
  const protocol =
    headerStore.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  return (
    <div className="space-y-8">
      <PageIntro
        title="Headless commerce API"
        description="The storefront is server-rendered, and the same catalog, cart, and checkout flows are available as JSON for any client."
      />
      <section className="space-y-3 rounded-2xl border bg-card p-5 text-sm">
        <h2 className="font-heading text-xl">Authentication</h2>
        <p className="text-muted-foreground">
          Sign in with POST /api/auth/login. The API sets an HTTP-only `ml_session`
          cookie. Cart, checkout, and order routes require that cookie. CORS
          supports credentialed requests from other origins.
        </p>
        <pre className="overflow-x-auto rounded-xl bg-muted p-4 text-xs">
{`curl -c cookies.txt -X POST ${origin}/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"customer@marketlane.local","password":"Customer123!"}'

curl -b cookies.txt ${origin}/api/cart`}
        </pre>
      </section>
      <section className="overflow-x-auto rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/60">
            <tr>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Path</th>
              <th className="px-4 py-3">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map(([method, path, purpose]) => (
              <tr key={`${method}-${path}`} className="border-b last:border-0">
                <td className="px-4 py-3 font-medium text-primary">{method}</td>
                <td className="px-4 py-3 font-mono text-xs">{path}</td>
                <td className="px-4 py-3 text-muted-foreground">{purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

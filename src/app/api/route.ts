import { json, options } from "@/lib/api";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  return json(request, {
    name: "Marketlane Headless API",
    version: "1.0",
    description:
      "JSON commerce API for catalog, hero slides, authentication, cart, checkout, and orders.",
    endpoints: {
      catalog: {
        products: "GET /api/catalog/products?q=&category=&sort=&featured=",
        product: "GET /api/catalog/products/:slug",
        categories: "GET /api/catalog/categories",
        stats: "GET /api/catalog/stats",
      },
      health: "GET /api/health",
      hero: "GET /api/hero",
      auth: {
        login: "POST /api/auth/login { email, password }",
        register: "POST /api/auth/register { email, password, fullName }",
        logout: "POST /api/auth/logout",
        me: "GET /api/auth/me",
      },
      cart: {
        get: "GET /api/cart",
        add: "POST /api/cart { productId, quantity }",
        update: "PATCH /api/cart/:itemId { quantity }",
        remove: "DELETE /api/cart/:itemId",
      },
      checkout: "POST /api/checkout { fullName, line1, city, postalCode, ... }",
      orders: {
        list: "GET /api/orders",
        detail: "GET /api/orders/:id",
      },
    },
  });
}

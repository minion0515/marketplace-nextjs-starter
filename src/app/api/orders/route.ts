import { apiError, json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { listCustomerOrders } from "@/lib/admin";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const orders = await listCustomerOrders(user.id);
  return json(request, { orders });
}

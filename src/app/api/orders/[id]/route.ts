import { apiError, json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerOrder } from "@/lib/admin";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const { id } = await params;
  const order = await getCustomerOrder(user.id, id);
  if (!order) return apiError(request, "Order not found.", 404);
  return json(request, order);
}

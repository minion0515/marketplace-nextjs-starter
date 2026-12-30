import { apiError, json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { placeOrderForUser } from "@/lib/checkout";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return apiError(request, "Sign in required.", 401);
  const body = (await request.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return apiError(request, "JSON body required.");

  try {
    const result = await placeOrderForUser(user.id, {
      fullName: body.fullName ?? "",
      line1: body.line1 ?? "",
      line2: body.line2,
      city: body.city ?? "",
      region: body.region,
      postalCode: body.postalCode ?? "",
      country: body.country,
      phone: body.phone,
    });
    return json(request, result, 201);
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_CART") {
      return apiError(request, "Your cart is empty.");
    }
    if (error instanceof Error && error.message === "STOCK") {
      return apiError(request, "One or more items no longer have enough stock.", 409);
    }
    if (error instanceof Error && error.message === "ADDRESS") {
      return apiError(request, "Enter a complete shipping address.");
    }
    return apiError(request, "Checkout could not be completed.", 500);
  }
}

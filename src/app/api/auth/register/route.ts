import { apiError, json, options } from "@/lib/api";
import { registerCustomer } from "@/lib/auth/credentials";
import { getSessionUser } from "@/lib/auth/session";
import { signUpSchema } from "@/lib/validations/auth";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signUpSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return apiError(request, parsed.error.issues[0]?.message ?? "Invalid registration details.");
  }
  const result = await registerCustomer(
    parsed.data.email,
    parsed.data.password,
    parsed.data.fullName,
  );
  if ("error" in result && result.error) {
    return apiError(request, result.error, 409);
  }
  const user = await getSessionUser();
  return json(request, { user }, 201);
}

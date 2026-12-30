import { apiError, json, options } from "@/lib/api";
import { authenticateUser } from "@/lib/auth/credentials";
import { getSessionUser } from "@/lib/auth/session";
import { signInSchema } from "@/lib/validations/auth";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signInSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return apiError(request, parsed.error.issues[0]?.message ?? "Invalid sign-in details.");
  }
  const result = await authenticateUser(parsed.data.email, parsed.data.password);
  if ("error" in result && result.error) {
    return apiError(request, result.error, 401);
  }
  const user = await getSessionUser();
  return json(request, { user });
}

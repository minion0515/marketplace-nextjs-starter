import { json, options } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  return json(request, { user });
}

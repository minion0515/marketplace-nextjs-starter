import { json, options } from "@/lib/api";
import { destroySession } from "@/lib/auth/credentials";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function POST(request: Request) {
  await destroySession();
  return json(request, { ok: true });
}

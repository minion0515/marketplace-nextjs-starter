import { json, options } from "@/lib/api";
import { getDatabaseUrl } from "@/lib/db";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const hostedPostgres = Boolean(getDatabaseUrl());
  return json(request, {
    ok: hostedPostgres || !process.env.VERCEL,
    database: hostedPostgres ? "postgres" : "pglite",
    vercel: Boolean(process.env.VERCEL),
  });
}

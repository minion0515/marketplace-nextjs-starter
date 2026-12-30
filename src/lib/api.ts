import { NextResponse } from "next/server";

export function corsHeaders(request: Request) {
  const origin = request.headers.get("origin") || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
}

export function json(request: Request, data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: corsHeaders(request),
  });
}

export function apiError(request: Request, message: string, status = 400) {
  return json(request, { error: message }, status);
}

export function options(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

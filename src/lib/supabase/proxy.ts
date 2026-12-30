import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "ml_session";
const SHOP_PROTECTED_PREFIXES = [
  "/shop/account",
  "/shop/checkout",
  "/shop/cart",
  "/shop/orders",
];
const ADMIN_PUBLIC_PATHS = ["/admin/login"];

function isShopProtected(pathname: string) {
  return SHOP_PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function isAdminPublic(pathname: string) {
  return ADMIN_PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (!hasSession && isShopProtected(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/shop/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (!hasSession && isAdminPath(pathname) && !isAdminPublic(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next({ request });
}

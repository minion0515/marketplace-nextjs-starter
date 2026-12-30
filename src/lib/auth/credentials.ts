import "server-only";

import { cookies } from "next/headers";
import { query } from "@/lib/db";
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth/password";
import { SESSION_COOKIE } from "@/lib/auth/session";

export async function createSession(userId: string) {
  const token = createSessionToken();
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
  await query(
    `INSERT INTO sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, hashSessionToken(token), expires.toISOString()],
  );
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query("DELETE FROM sessions WHERE token_hash = $1", [
      hashSessionToken(token),
    ]);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function authenticateUser(email: string, password: string) {
  const users = await query<{
    id: string;
    password_hash: string;
    account_status: string;
  }>("SELECT id, password_hash, account_status FROM users WHERE email = $1", [
    email.toLowerCase(),
  ]);
  const user = users.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return { error: "Invalid email or password." as const };
  }
  if (user.account_status !== "active") {
    return { error: "This account is not active." as const };
  }
  await createSession(user.id);
  return { userId: user.id };
}

export async function registerCustomer(
  email: string,
  password: string,
  fullName: string,
) {
  const normalized = email.toLowerCase();
  const existing = await query("SELECT id FROM users WHERE email = $1", [normalized]);
  if (existing.rows[0]) {
    return { error: "An account with that email already exists." as const };
  }
  const inserted = await query<{ id: string }>(
    `INSERT INTO users (email, password_hash, full_name)
     VALUES ($1, $2, $3) RETURNING id`,
    [normalized, await hashPassword(password), fullName],
  );
  const userId = inserted.rows[0].id;
  await query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = 'customer'`,
    [userId],
  );
  await query("INSERT INTO carts (user_id) VALUES ($1)", [userId]);
  await createSession(userId);
  return { userId };
}

"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { query } from "@/lib/db";
import { canAccessDashboard } from "@/lib/auth/roles";
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth/password";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";

export type AuthActionState = {
  error?: string;
  success?: string;
};

function safeNextPath(value: string | undefined, fallback: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}

async function createSession(userId: string) {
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
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      next: formData.get("next") || undefined,
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid sign-in details." };
    }

    const users = await query<{
      id: string;
      password_hash: string;
      account_status: string;
    }>("SELECT id, password_hash, account_status FROM users WHERE email = $1", [
      parsed.data.email.toLowerCase(),
    ]);
    const user = users.rows[0];
    if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
      return { error: "Invalid email or password." };
    }
    if (user.account_status !== "active") {
      return { error: "This account is not active." };
    }

    await createSession(user.id);

    const rolesResult = await query<{ name: string }>(
      `SELECT r.name
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = $1`,
      [user.id],
    );
    const roles = rolesResult.rows.map((item) => item.name);
    const nextPath = safeNextPath(parsed.data.next, "");
    if (nextPath.startsWith("/admin")) {
      if (!canAccessDashboard(roles)) {
        return { error: "This account cannot access the dashboard." };
      }
      redirect(nextPath || "/admin/dashboard");
    }

    redirect(nextPath || "/shop/account");
  } catch (error) {
    unstable_rethrow(error);
    return { error: "Sign in failed. Please try again." };
  }

  return { error: "Sign in failed. Please try again." };
}

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
    const parsed = signUpSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      fullName: formData.get("fullName"),
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid registration details." };
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows[0]) {
      return { error: "An account with that email already exists." };
    }

    const inserted = await query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name)
       VALUES ($1, $2, $3) RETURNING id`,
      [email, await hashPassword(parsed.data.password), parsed.data.fullName],
    );
    const userId = inserted.rows[0].id;
    await query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, id FROM roles WHERE name = 'customer'`,
      [userId],
    );
    await query("INSERT INTO carts (user_id) VALUES ($1)", [userId]);
    await createSession(userId);
    redirect("/shop/account");
  } catch (error) {
    unstable_rethrow(error);
    return { error: "Account could not be created. Please try again." };
  }

  return { error: "Account could not be created. Please try again." };
}

export async function signOutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query("DELETE FROM sessions WHERE token_hash = $1", [
      hashSessionToken(token),
    ]);
  }
  cookieStore.delete(SESSION_COOKIE);
  redirect("/shop");
}

import "server-only";

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function createSessionToken() {
  return randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.VERCEL) {
      throw new Error(
        "SESSION_SECRET must be set on Vercel. Add a long random value in the project environment variables.",
      );
    }
    return createHash("sha256")
      .update(`marketlane-local-session-secret:${token}`)
      .digest("hex");
  }
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
}

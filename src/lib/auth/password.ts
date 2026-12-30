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
  const secret =
    process.env.SESSION_SECRET ||
    (process.env.VERCEL
      ? "marketlane-vercel-session-secret"
      : "marketlane-local-session-secret");
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
}

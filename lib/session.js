import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { query } from "./db";

const COOKIE = "session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

// Key used to sign login cookies. Uses AUTH_SECRET if you set one; otherwise
// it is derived from the database connection string, which is already a
// secret stored in Vercel (never in the code).
function secretKey() {
  let secret = process.env.AUTH_SECRET;
  if (!secret) {
    const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!dbUrl) throw new Error("DATABASE_URL is not set. Connect a Neon database in Vercel.");
    secret = createHash("sha256").update("use-it-up-session:" + dbUrl).digest("hex");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

// Returns { id, email, is_pro } for the logged-in user, or null.
export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const { rows } = await query("SELECT id, email, is_pro FROM users WHERE id = $1", [payload.uid]);
    return rows[0] || null;
  } catch {
    return null;
  }
}

"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";

function readForm(formData) {
  return {
    email: String(formData.get("email") || "").trim().toLowerCase(),
    password: String(formData.get("password") || ""),
  };
}

// Turns setup problems (missing env vars, database unreachable) into a
// readable message instead of a blank "server error" page.
function setupError(err, email) {
  console.error(err);
  const msg = /is not set/.test(err.message)
    ? err.message
    : "We couldn't reach the database. Please try again in a moment.";
  return { error: msg, email };
}

export async function signup(_prev, formData) {
  try {
    return await signupInner(formData);
  } catch (err) {
    if (err?.digest?.startsWith?.("NEXT_REDIRECT")) throw err;
    return setupError(err, String(formData.get("email") || ""));
  }
}

export async function login(_prev, formData) {
  try {
    return await loginInner(formData);
  } catch (err) {
    if (err?.digest?.startsWith?.("NEXT_REDIRECT")) throw err;
    return setupError(err, String(formData.get("email") || ""));
  }
}

async function signupInner(formData) {
  const { email, password } = readForm(formData);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email.", email };
  if (password.length < 8) return { error: "Password must be at least 8 characters.", email };

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id",
    [email, hash]
  );
  if (!rows[0]) return { error: "An account with that email already exists. Try logging in.", email };

  await createSession(rows[0].id);
  redirect("/dashboard");
}

async function loginInner(formData) {
  const { email, password } = readForm(formData);
  const { rows } = await query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return { error: "Wrong email or password.", email };
  }
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

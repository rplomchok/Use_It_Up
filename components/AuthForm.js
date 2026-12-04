"use client";

import { useActionState } from "react";
import Link from "next/link";

export default function AuthForm({ mode, action }) {
  const [state, formAction, pending] = useActionState(action, null);
  const isSignup = mode === "signup";
  return (
    <div className="auth-card">
      <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="auth-sub">
        {isSignup ? "Start turning your fridge into dinner." : "Log in to see your recipes."}
      </p>
      <form action={formAction} className="auth-form">
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" defaultValue={state?.email || ""} />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isSignup ? 8 : undefined}
            autoComplete={isSignup ? "new-password" : "current-password"}
          />
        </label>
        {state?.error && <p className="auth-error" role="alert">{state.error}</p>}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
        </button>
      </form>
      <p className="auth-switch">
        {isSignup ? (
          <>Already have an account? <Link href="/login">Log in</Link></>
        ) : (
          <>New here? <Link href="/signup">Create an account</Link></>
        )}
      </p>
    </div>
  );
}

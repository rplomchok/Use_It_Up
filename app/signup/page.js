import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import AuthForm from "@/components/AuthForm";
import { signup } from "@/app/actions";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Sign up – Use It Up" };

export default async function SignupPage() {
  if (await getCurrentUser().catch(() => null)) redirect("/dashboard");
  return (
    <>
      <Nav />
      <main className="auth-page"><AuthForm mode="signup" action={signup} /></main>
    </>
  );
}

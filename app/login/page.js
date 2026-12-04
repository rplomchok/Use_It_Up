import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import AuthForm from "@/components/AuthForm";
import { login } from "@/app/actions";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Log in – Use It Up" };

export default async function LoginPage() {
  if (await getCurrentUser().catch(() => null)) redirect("/dashboard");
  return (
    <>
      <Nav />
      <main className="auth-page"><AuthForm mode="login" action={login} /></main>
    </>
  );
}

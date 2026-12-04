import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { getCurrentUser } from "@/lib/session";
import RecipeForm from "@/components/RecipeForm";

export const metadata = { title: "Dashboard – Use It Up" };
export const dynamic = "force-dynamic";
export const maxDuration = 60; // AI requests can take a little while

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <>
      <Nav />
      <main className="container dashboard">
        <h1>Hi, {user.email}</h1>
        <p className="plan-pill">{user.is_pro ? "Pro plan" : "Free plan"}</p>
        <RecipeForm isPro={user.is_pro} />
      </main>
    </>
  );
}

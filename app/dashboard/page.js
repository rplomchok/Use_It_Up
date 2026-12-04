import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Dashboard – Use It Up" };
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <>
      <Nav />
      <main className="container dashboard">
        <h1>Hi, {user.email}</h1>
        <p className="plan-pill">{user.is_pro ? "Pro plan" : "Free plan"}</p>
        <div className="feature">
          <h3>What's in your fridge?</h3>
          <p>The recipe generator is coming next — snap a photo or type your ingredients and get dinner ideas that use up what's expiring first.</p>
        </div>
      </main>
    </>
  );
}

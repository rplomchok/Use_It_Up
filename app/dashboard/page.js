import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { getCurrentUser } from "@/lib/session";
import RecipeForm from "@/components/RecipeForm";
import { startCheckout, confirmCheckout } from "@/app/billing";

export const metadata = { title: "Dashboard – Use It Up" };
export const dynamic = "force-dynamic";
export const maxDuration = 60; // AI requests can take a little while

export default async function Dashboard({ searchParams }) {
  let user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  let notice = null;
  if (params.checkout === "success") {
    if (await confirmCheckout(params.session_id, user)) {
      user = { ...user, is_pro: true };
      notice = { ok: true, text: "🎉 You're on Pro! Enjoy unlimited recipes." };
    } else if (!user.is_pro) {
      notice = { ok: false, text: "We couldn't confirm your payment yet. If you were charged, refresh in a moment." };
    }
  } else if (params.checkout === "cancelled") {
    notice = { ok: false, text: "Checkout cancelled — you weren't charged." };
  } else if (params.checkout === "error") {
    notice = { ok: false, text: "Payments aren't working right now. Please try again later." };
  }

  return (
    <>
      <Nav />
      <main className="container dashboard">
        <h1>Hi, {user.email}</h1>
        <p className="plan-pill">{user.is_pro ? "Pro plan" : "Free plan"}</p>
        {notice && <p className={notice.ok ? "notice-ok" : "auth-error"}>{notice.text}</p>}

        {!user.is_pro && (
          <form action={startCheckout} className="upgrade-banner">
            <div>
              <strong>Go Pro for $1/month</strong>
              <span>Unlimited recipes, every day of the week.</span>
            </div>
            <button className="btn btn-primary" type="submit">Go Pro</button>
          </form>
        )}

        <RecipeForm isPro={user.is_pro} />
      </main>
    </>
  );
}

import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logout } from "@/app/actions";

export default async function Nav({ showSectionLinks = false }) {
  const user = await getCurrentUser().catch(() => null);
  return (
    <nav>
      <div className="container">
        <Link href="/" className="logo">Use It <span>Up</span></Link>
        {showSectionLinks && (
          <div className="nav-links">
            <a href="/#what">What it does</a>
            <a href="/#how">How it works</a>
            <a href="/#pricing">Pricing</a>
          </div>
        )}
        <div className="nav-auth">
          {user ? (
            <>
              <Link href="/dashboard" className="nav-text">Dashboard</Link>
              <form action={logout}>
                <button className="btn btn-outline btn-sm" type="submit">Log out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-text">Log in</Link>
              <Link href="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

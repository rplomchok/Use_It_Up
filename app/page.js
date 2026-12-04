import Link from "next/link";
import Nav from "@/components/Nav";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Nav showSectionLinks />

      <header className="hero">
        <div className="container">
          <div>
            <h1>Use It <span>Up</span></h1>
            <p>
              For college students cooking for themselves on a tight budget. Snap a photo of your
              fridge and get recipes that use up what's about to go bad — before it ends up in the trash.
            </p>
            <div className="hero-actions">
              <Link href="/signup" className="btn btn-primary">Get started free</Link>
              <a href="#how" className="btn btn-outline">See how it works</a>
            </div>
          </div>

          <div className="mock" aria-hidden="true">
            <div className="mock-label">In your fridge</div>
            <div className="chips">
              <span className="chip expiring">Spinach · 1 day</span>
              <span className="chip expiring">Chicken · 2 days</span>
              <span className="chip">Eggs</span>
              <span className="chip">Rice</span>
              <span className="chip">Garlic</span>
              <span className="chip">Lemon</span>
            </div>
            <div className="mock-label">Cook tonight</div>
            <div className="recipe">
              <div className="recipe-emoji">🍋</div>
              <div><strong>Lemon garlic chicken &amp; spinach</strong><small>25 min · one pan · uses 2 expiring items</small></div>
            </div>
            <div className="recipe">
              <div className="recipe-emoji">🍳</div>
              <div><strong>Spinach fried rice</strong><small>15 min · beginner · uses 1 expiring item</small></div>
            </div>
          </div>
        </div>
      </header>

      <section id="what">
        <div className="container">
          <span className="eyebrow">Who it's for</span>
          <h2>First time cooking for yourself?</h2>
          <p className="section-intro">
            You moved off campus, you're buying your own groceries, and half of them go bad before you
            remember they're there. Use It Up's AI looks at what you have and tells you exactly what to
            cook tonight — starting with the food that's closest to expiring.
          </p>

          <div className="features">
            <div className="feature">
              <div className="feature-icon">📸</div>
              <h3>Snap your fridge</h3>
              <p>Take a photo or type what you have. The AI identifies your ingredients for you.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">⏰</div>
              <h3>Expiring food first</h3>
              <p>Recipes are built around what's about to go bad, so you stop throwing money in the trash.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🍳</div>
              <h3>Made for your kitchen</h3>
              <p>Matched to your time, your skill level, and the tools you actually own — even if that's one pan and a microwave.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="how">
        <div className="container">
          <span className="eyebrow">How it works</span>
          <h2>Three steps to dinner</h2>
          <p className="section-intro">From open fridge to plate in minutes.</p>

          <ol className="steps">
            <li className="step">
              <h3>Show us your fridge</h3>
              <p>Snap a photo or list your ingredients, and mark anything that needs to be used soon.</p>
            </li>
            <li className="step">
              <h3>Tell us your situation</h3>
              <p>How much time you have, how confident you are in the kitchen, and what tools you've got.</p>
            </li>
            <li className="step">
              <h3>Cook &amp; enjoy</h3>
              <p>Follow simple step-by-step recipes made for your kitchen, and stop tossing food you paid for.</p>
            </li>
          </ol>
        </div>
      </section>

      <section id="pricing">
        <div className="container">
          <span className="eyebrow">Pricing</span>
          <h2>Cheaper than the groceries you'll save</h2>
          <p className="section-intro">
            If Pro saves you from tossing one carton of eggs a month, it's already paid for itself.
          </p>

          <div className="pricing">
            <div className="plan">
              <h3>Free</h3>
              <div className="price">$0<span> / month</span></div>
              <ul>
                <li>3 recipes per week</li>
                <li>Photo or typed ingredients</li>
                <li>Expiring-first suggestions</li>
              </ul>
              <Link href="/signup" className="btn btn-outline">Start for free</Link>
            </div>
            <div className="plan featured">
              <span className="badge">Best value</span>
              <h3>Pro</h3>
              <div className="price">$1<span> / month</span></div>
              <ul>
                <li>Unlimited recipes</li>
                <li>Photo or typed ingredients</li>
                <li>Matched to your time, skill &amp; tools</li>
                <li>Expiring-first suggestions</li>
              </ul>
              <Link href="/signup" className="btn btn-primary">Go Pro</Link>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <p>Created by <strong>Rebecca Plomchok</strong></p>
        </div>
      </footer>
    </>
  );
}

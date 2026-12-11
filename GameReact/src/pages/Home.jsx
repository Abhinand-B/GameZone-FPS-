import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import { PartArt, PcRig } from '../components/HomeArt';
import { Hud, SpecSheet } from '../components/BudgetPanels';
import { SLOTS, PRESETS, tierFor, inr } from '../data/homeData';
import '../App.css';
import '../Home.css';

function Home() {
  const { user } = useAuth();
  const { hash } = useLocation();
  const [budget, setBudget] = useState('101000');

  // when arriving from another page via /#components etc., scroll to that section
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const value = Number(budget);
  const valid = Number.isFinite(value) && value > 0;

  // Saved builds live inside the Build PC page ("My builds" tab).
  // Logged-out users go to login first.
  const savedHref = user ? '/buildpc?tab=saved' : '/login';

  return (
    <div className="gz-app">
      <SiteHeader />

      <main>
        <section className="gz-hero" id="home">
          <div className="gz-hero-copy">
            <p className="gz-live"><i aria-hidden="true" />Your build. Your rules.</p>
            <h1>Build your ultimate <span>gaming PC</span></h1>
            <p className="gz-lead">
              Pick your parts, see which performance tier your budget reaches, and plan a rig
              where every component works together.
            </p>
            <div className="gz-actions">
              <Link to="/buildpc" className="gz-btn gz-btn-solid gz-btn-lg">Build your PC</Link>
              <Link to={savedHref} className="gz-btn gz-btn-ghost gz-btn-lg">Saved builds</Link>
              <a href="#loadout" className="gz-btn gz-btn-ghost gz-btn-lg">Explore components</a>
            </div>
            <p className="gz-hint">Hover or tap a part on the rig to see what it does.</p>
          </div>
          <PcRig />
        </section>

        <section className="gz-strip" aria-label="Highlights">
          <p><b>{SLOTS.length}</b> component categories</p>
          <p><b>₹</b> prices in rupees</p>
          <p><b>Free</b> to browse and plan</p>
        </section>

        <section className="gz-section" id="loadout">
          <div className="gz-head">
            <h2>Choose your components</h2>
            <p>
              {SLOTS.length} categories make up a complete gaming setup, from the core parts to your
              monitor and gadgets. The impact bar shows how much each one moves your FPS.
            </p>
          </div>
          <div className="gz-slots">
            {SLOTS.map((s) => (
              <article className="gz-slot" key={s.category}>
                <div className="gz-slot-art">
                  <PartArt category={s.category} />
                  <span className="gz-slot-tag">{s.category}</span>
                </div>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <div className="gz-impact" aria-label={`FPS impact ${s.impact} out of 10`}>
                  <span>FPS impact</span>
                  <div>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < s.impact ? 'on' : ''} />)}</div>
                </div>
                <Link to={`/components/${s.category.toLowerCase()}`} className="gz-btn gz-btn-ghost">Explore {s.category}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className="gz-section gz-builder" id="builder">
          <div>
            <h2>Build smart. <span>Spend smarter.</span></h2>
            <p className="gz-lead">Enter your budget. Your tier, estimated FPS and part-by-part split update as you type.</p>

            <label htmlFor="gz-budget" className="gz-label">Your budget</label>
            <div className={`gz-field ${!valid ? 'has-error' : ''}`}>
              <span aria-hidden="true">₹</span>
              <input id="gz-budget" type="number" inputMode="numeric" min="1" value={budget}
                aria-invalid={!valid} aria-describedby="gz-msg" onChange={(e) => setBudget(e.target.value)} />
            </div>
            <p id="gz-msg" className={valid ? 'gz-note' : 'gz-error'} role={valid ? undefined : 'alert'}>
              {valid ? 'Frame rates are estimates for modern AAA games. The split covers the PC only, not monitor or gadgets.' : 'Enter a budget greater than ₹0.'}
            </p>
            <div className="gz-presets" role="group" aria-label="Quick budgets">
              {PRESETS.map((n) => (
                <button key={n} type="button" className={`gz-chip ${value === n ? 'is-on' : ''}`}
                  onClick={() => setBudget(String(n))}>
                  {inr(n)} · {tierFor(n).name}
                </button>
              ))}
            </div>

            {valid && (
              <>
                <SpecSheet budget={value} />
                <Link to={`/buildpc?budget=${Math.round(value)}`} className="gz-btn gz-btn-solid gz-specs-cta">
                  Build with this budget
                </Link>
              </>
            )}
          </div>

          {valid ? <Hud budget={value} label="Your build" />
            : <div className="gz-empty"><p>Enter a budget to see your tier.</p></div>}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default Home;

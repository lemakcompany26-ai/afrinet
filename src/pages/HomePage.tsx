import {
  ArrowRight,
  BriefcaseBusiness,
  ShoppingBag,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import { platformHighlights } from "../data/demo";

export default function HomePage() {
  return (
    <div className="page-stack">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow">WELCOME TO YOUR WORKSPACE</span>
          <h2>Everything local.<br /><span>Everything connected.</span></h2>
          <p>
            Find trusted services, discover products and connect with
            businesses across Nigeria.
          </p>
          <div className="welcome-actions">
            <Link to="/naijafix" className="button button-primary">
              Explore NaijaFix <ArrowRight size={16} />
            </Link>
            <Link to="/naijatrade" className="button button-secondary">
              Browse NaijaTrade
            </Link>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-core">A<span>.</span></div>
          <div className="art-chip chip-top">SERVICES</div>
          <div className="art-chip chip-bottom">MARKETPLACE</div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR PLATFORM</span>
            <h2>AFRINET at a glance</h2>
          </div>
          <span className="preview-tag">Preview environment</span>
        </div>

        <div className="stats-grid">
          <StatCard
            label="Core modules"
            value="02"
            detail="NaijaFix and NaijaTrade"
            icon={BriefcaseBusiness}
            accent="violet"
          />
          <StatCard
            label="Platform audience"
            value="Everyone"
            detail="Customers, providers and sellers"
            icon={Users}
            accent="green"
          />
          <StatCard
            label="Marketplace"
            value="Unified"
            detail="Discover products and services"
            icon={ShoppingBag}
            accent="orange"
          />
          <StatCard
            label="Trust foundation"
            value="In progress"
            detail="Verification and safety workflows"
            icon={ShieldCheck}
            accent="green"
          />
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE</span>
            <h2>Two ways to get things done</h2>
            <p className="section-description">
              Choose the experience that matches what you need today.
            </p>
          </div>
        </div>

        <div className="module-grid">
          <Link to="/naijafix" className="module-card fix-card">
            <div className="module-icon"><BriefcaseBusiness size={24} /></div>
            <span className="module-kicker">SERVICES</span>
            <h3>NaijaFix</h3>
            <p>Discover skilled professionals for repairs, home services,
              events and everyday jobs.</p>
            <span className="module-link">Explore services <ArrowRight size={16} /></span>
          </Link>

          <Link to="/naijatrade" className="module-card trade-card">
            <div className="module-icon"><ShoppingBag size={24} /></div>
            <span className="module-kicker">MARKETPLACE</span>
            <h3>NaijaTrade</h3>
            <p>Explore products from local sellers and discover businesses
              ready to serve you.</p>
            <span className="module-link">Explore marketplace <ArrowRight size={16} /></span>
          </Link>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE AFRINET FOUNDATION</span>
            <h2>Built around real connections</h2>
          </div>
        </div>
        <div className="highlights-grid">
          {platformHighlights.map((item) => (
            <article className="highlight-card" key={item.title}>
              <span className="highlight-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

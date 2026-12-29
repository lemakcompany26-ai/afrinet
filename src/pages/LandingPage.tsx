
import { ArrowRight, BriefcaseBusiness, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

import LandingHeader from '../components/LandingHeader';
import LandingVideoGrid from '../components/LandingVideoGrid';
import ProfessionShowcase from '../components/ProfessionShowcase';
import TradeShowcase from '../components/TradeShowcase';
import LandingFeatureGrid from '../components/LandingFeatureGrid';
import HowItWorks from '../components/HowItWorks';
import LandingCta from '../components/LandingCta';
import LandingFooter from '../components/LandingFooter';

import '../styles/landing.css';

export default function LandingPage() {
  return (
    <main className="af-landing">

      {/* Nine-video introduction comes first */}
      <LandingVideoGrid />

      {/* Existing landing page remains below */}
      <LandingHeader />

      <section className="af-hero">
        <div className="af-hero-glow" />

        <div className="af-hero-content">
          <span className="af-hero-label">
            THE CONNECTED MARKETPLACE
          </span>

          <h1>
            Find talent.
            <br />
            Discover products.
            <br />
            <span>Grow with AFRINET.</span>
          </h1>

          <p>
            One platform to find trusted professionals, discover products,
            connect with businesses and create new opportunities.
          </p>

          <div className="af-hero-actions">
            <Link to="/naijafix" className="af-primary-button">
              Find a professional <ArrowRight size={18} />
            </Link>

            <Link to="/naijatrade" className="af-secondary-button">
              Explore products <ArrowRight size={18} />
            </Link>
          </div>

          <div className="af-hero-trust">
            <span>
              <BriefcaseBusiness size={16} />
              Services marketplace
            </span>

            <span>
              <ShoppingBag size={16} />
              Products marketplace
            </span>
          </div>
        </div>

        <div className="af-hero-visual">
          <div className="af-hero-image-main">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1100&q=90"
              alt="Professionals collaborating"
            />
          </div>

          <div className="af-hero-floating af-floating-one">
            <span className="af-floating-dot" />
            <div>
              <strong>NaijaFix</strong>
              <small>Find skilled professionals</small>
            </div>
          </div>

          <div className="af-hero-floating af-floating-two">
            <ShoppingBag size={20} />
            <div>
              <strong>NaijaTrade</strong>
              <small>Discover products and stores</small>
            </div>
          </div>
        </div>
      </section>

      <div className="af-marketplace-strip">
        <span>ONE AFRINET ACCOUNT</span>
        <span className="af-strip-line" />
        <span>TWO MARKETPLACES</span>
        <span className="af-strip-line" />
        <span>MORE OPPORTUNITIES</span>
      </div>

      <ProfessionShowcase />
      <TradeShowcase />
      <LandingFeatureGrid />
      <HowItWorks />
      <LandingCta />
      <LandingFooter />

    </main>
  );
}

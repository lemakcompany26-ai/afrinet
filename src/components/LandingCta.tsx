import { ArrowRight, BriefcaseBusiness, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingCta() {
  return (
    <section className="af-cta-section">
      <div className="af-cta-copy">
        <span className="af-eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</span>
        <h2>Ready to connect, trade and grow?</h2>
        <p>Join AFRINET to discover services, reach customers and grow your business.</p>
        <Link to="/signup" className="af-primary-button">
          Create your free account <ArrowRight size={18} />
        </Link>
      </div>

      <div className="af-cta-options">
        <Link to="/naijafix">
          <BriefcaseBusiness size={23} />
          <span><strong>Need a professional?</strong><small>Explore NaijaFix</small></span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/naijatrade">
          <ShoppingBag size={23} />
          <span><strong>Looking to buy or sell?</strong><small>Explore NaijaTrade</small></span>
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}

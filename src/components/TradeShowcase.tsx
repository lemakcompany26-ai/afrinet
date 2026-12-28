import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tradeShowcase } from '../data/landingContent';

export default function TradeShowcase() {
  return (
    <section className="af-trade-section" id="naijatrade">
      <div className="af-section-heading">
        <div>
          <span className="af-eyebrow">NAIJATRADE MARKETPLACE</span>
          <h2>Discover products. <span>Grow businesses.</span></h2>
          <p>Explore products from sellers, retailers, wholesalers and growing Nigerian businesses.</p>
        </div>
        <Link to="/naijatrade" className="af-text-link">
          Explore NaijaTrade <ArrowRight size={17} />
        </Link>
      </div>

      <div className="af-trade-grid">
        {tradeShowcase.map((item) => (
          <Link to="/naijatrade" className="af-trade-card" key={item.title}>
            <img src={item.image} alt={item.title} loading="lazy" />
            <div className="af-trade-overlay">
              <span>{item.description}</span>
              <h3>{item.title}</h3>
              <span className="af-trade-arrow"><ArrowRight size={17} /></span>
            </div>
          </Link>
        ))}
      </div>

      <div className="af-trade-banner">
        <div className="af-trade-banner-icon"><ShoppingBag size={25} /></div>
        <div>
          <h3>Have products to sell?</h3>
          <p>Create your store and put your products in front of more buyers.</p>
        </div>
        <Link to="/naijatrade/store">Open your store <ArrowRight size={17} /></Link>
      </div>
    </section>
  );
}

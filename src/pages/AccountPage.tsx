import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ShoppingBag,
  Wrench,
  CalendarDays,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AccountPage() {
  const { profile } = useAuth();

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">YOUR AFRINET WORKSPACE</span>
          <h1>Welcome back, {firstName}.</h1>
          <p>Discover opportunities, find trusted professionals and grow your business.</p>
        </div>
        <div className="welcome-symbol">A</div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">GET STARTED</span>
            <h2>What would you like to do?</h2>
          </div>
        </div>

        <div className="dashboard-action-grid">
          <Link to="/naijafix" className="dashboard-action-card">
            <span className="action-icon"><Wrench size={23} /></span>
            <h3>Find a professional</h3>
            <p>Discover electricians, mechanics, lawyers and more.</p>
            <span className="action-link">Explore NaijaFix <ArrowUpRight size={16} /></span>
          </Link>

          <Link to="/naijatrade" className="dashboard-action-card">
            <span className="action-icon"><ShoppingBag size={23} /></span>
            <h3>Shop products</h3>
            <p>Discover products from businesses and sellers.</p>
            <span className="action-link">Explore NaijaTrade <ArrowUpRight size={16} /></span>
          </Link>

          <Link to="/professional/services" className="dashboard-action-card">
            <span className="action-icon"><BriefcaseBusiness size={23} /></span>
            <h3>Offer your services</h3>
            <p>Publish your skills and reach potential customers.</p>
            <span className="action-link">Manage services <ArrowUpRight size={16} /></span>
          </Link>

          <Link to="/bookings" className="dashboard-action-card">
            <span className="action-icon"><CalendarDays size={23} /></span>
            <h3>My bookings</h3>
            <p>Review your service requests and booking history.</p>
            <span className="action-link">View bookings <ArrowUpRight size={16} /></span>
          </Link>
        </div>
      </section>

      <section className="dashboard-callout">
        <div>
          <span className="section-kicker">BUILD YOUR PRESENCE</span>
          <h2>Turn your skills into opportunities.</h2>
          <p>Create a service listing and let customers find your work.</p>
        </div>
        <Link to="/professional/services/new" className="primary-action">
          <Plus size={17} /> Add a service
        </Link>
      </section>
    </div>
  );
}

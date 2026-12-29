import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  ShoppingBag,
  Wrench,
  CalendarDays,
  Plus,
  Contact,
  Wallet,
  Store,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function AccountPage() {
  const { profile } = useAuth();

  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-kicker">YOUR AFRINET WORKSPACE</span>
          <h1>Welcome back, {firstName}.</h1>
          <p>
            Discover professionals, shop products, manage your services
            and grow your business.
          </p>
        </div>
        <div className="welcome-symbol">A</div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">MARKETPLACES</span>
            <h2>Explore AFRINET</h2>
          </div>
        </div>

        <div className="dashboard-action-grid">
          <Link to="/naijafix" className="dashboard-action-card">
            <span className="action-icon">
              <Wrench size={23} />
            </span>
            <h3>Find a professional</h3>
            <p>Discover electricians, mechanics, lawyers and more.</p>
            <span className="action-link">
              Explore NaijaFix <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/naijatrade" className="dashboard-action-card">
            <span className="action-icon">
              <ShoppingBag size={23} />
            </span>
            <h3>Shop products</h3>
            <p>Discover products from businesses and sellers.</p>
            <span className="action-link">
              Explore NaijaTrade <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/bookings" className="dashboard-action-card">
            <span className="action-icon">
              <CalendarDays size={23} />
            </span>
            <h3>My bookings</h3>
            <p>Review your service requests and booking history.</p>
            <span className="action-link">
              View bookings <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/contacts/review" className="dashboard-action-card">
            <span className="action-icon">
              <Contact size={23} />
            </span>
            <h3>Submit contacts</h3>
            <p>Select or enter contacts and submit them for review.</p>
            <span className="action-link">
              Add contacts <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR BUSINESS</span>
            <h2>Start selling or offering services</h2>
          </div>
        </div>

        <div className="dashboard-action-grid">
          <Link to="/professional/setup" className="dashboard-action-card">
            <span className="action-icon">
              <BriefcaseBusiness size={23} />
            </span>
            <h3>Professional account</h3>
            <p>
              Upload your profile photo, three work samples and service
              details for verification.
            </p>
            <span className="action-link">
              Create professional profile <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/seller/setup" className="dashboard-action-card">
            <span className="action-icon">
              <Store size={23} />
            </span>
            <h3>Seller account</h3>
            <p>
              Create your store and submit products with photos, prices
              and available stock.
            </p>
            <span className="action-link">
              Open seller account <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/professional/services" className="dashboard-action-card">
            <span className="action-icon">
              <Wrench size={23} />
            </span>
            <h3>Manage services</h3>
            <p>Manage your existing professional service listings.</p>
            <span className="action-link">
              View services <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/seller/products" className="dashboard-action-card">
            <span className="action-icon">
              <ShoppingBag size={23} />
            </span>
            <h3>Manage products</h3>
            <p>Manage products submitted to NaijaTrade.</p>
            <span className="action-link">
              View products <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ACCOUNT</span>
            <h2>Manage your account</h2>
          </div>
        </div>

        <div className="dashboard-action-grid">
          <Link to="/wallet/fund" className="dashboard-action-card">
            <span className="action-icon">
              <Wallet size={23} />
            </span>
            <h3>Wallet funding</h3>
            <p>Fund your AFRINET wallet for eligible purchases and services.</p>
            <span className="action-link">
              Fund wallet <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/freelancer/payout" className="dashboard-action-card">
            <span className="action-icon">
              <Wallet size={23} />
            </span>
            <h3>Payout requests</h3>
            <p>View the payout request page for your eligible earnings.</p>
            <span className="action-link">
              Manage payouts <ArrowUpRight size={16} />
            </span>
          </Link>

          <Link to="/profile" className="dashboard-action-card">
            <span className="action-icon">
              <UserRound size={23} />
            </span>
            <h3>My profile</h3>
            <p>Update your account details and profile information.</p>
            <span className="action-link">
              Edit profile <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

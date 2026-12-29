
import { Link } from "react-router-dom";
import { ShoppingBag, Wrench, Store, ArrowRight } from "lucide-react";

const accountOptions = [
  {
    role: "customer",
    title: "Customer account",
    description: "Find professionals, hire workers, buy products and manage your orders.",
    icon: ShoppingBag,
    action: "Continue as customer",
  },
  {
    role: "professional",
    title: "Work professional",
    description: "Create your professional profile, showcase your work and receive jobs.",
    icon: Wrench,
    action: "Register as professional",
  },
  {
    role: "seller",
    title: "Seller / Business",
    description: "Open your store, publish products, manage stock and receive orders.",
    icon: Store,
    action: "Register as seller",
  },
];

export default function JoinPage() {
  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <Link to="/" className="auth-back">← AFRINET home</Link>

        <div className="auth-brand-mark">A</div>
        <span className="section-kicker">WELCOME TO AFRINET</span>

        <h1>Choose your account</h1>
        <p className="auth-description">
          Select how you want to use AFRINET before creating your account.
          Each account has its own workspace and features.
        </p>

        <div className="dashboard-action-grid">
          {accountOptions.map(({ role, title, description, icon: Icon, action }) => (
            <Link
              key={role}
              to={`/register?role=${role}`}
              className="dashboard-action-card"
            >
              <span className="action-icon">
                <Icon size={25} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="action-link">
                {action} <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

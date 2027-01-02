import { Link, Navigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ShoppingBag,
  UserRound,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const options = [
  {
    role: "customer",
    title: "Customer",
    description: "Discover professionals, shop products and manage bookings.",
    path: "/workspace/customer",
    icon: UserRound,
    color: "purple",
  },
  {
    role: "professional",
    title: "Professional",
    description: "Manage services, customer requests and professional earnings.",
    path: "/workspace/professional",
    icon: BriefcaseBusiness,
    color: "green",
  },
  {
    role: "seller",
    title: "Seller",
    description: "Manage your store, products, customer orders and sales.",
    path: "/workspace/seller",
    icon: ShoppingBag,
    color: "blue",
  },
];

export default function WorkspaceSwitcherPage() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Loading your account...</p>
      </main>
    );
  }

  if (!profile) return <Navigate to="/login" replace />;

  if (profile.account_role !== "both") {
    return (
      <Navigate
        to={`/workspace/${profile.account_role || "customer"}`}
        replace
      />
    );
  }

  return (
    <main className="afr-switch-workspace">
      <style>{`
        .afr-switch-workspace {
          min-height:100vh;
          padding:35px 18px;
          color:#fff;
          background:
            radial-gradient(ellipse at 50% 0%,rgba(139,92,246,.18),transparent 40%),
            #0d0914;
        }
        .afr-switch-inner {
          width:min(680px,100%);
          margin:0 auto;
        }
        .afr-switch-logo {
          display:flex;align-items:center;gap:10px;
          font-size:19px;font-weight:950;
        }
        .afr-switch-mark {
          display:grid;place-items:center;
          width:39px;height:39px;border-radius:12px;
          background:linear-gradient(135deg,#a855f7,#6d28d9);
        }
        .afr-switch-heading {margin:45px 0 22px}
        .afr-switch-heading small {
          color:#c084fc;font-size:10px;font-weight:900;letter-spacing:1.5px;
        }
        .afr-switch-heading h1 {
          margin:9px 0;color:#fff;font-size:29px;letter-spacing:-1px;
        }
        .afr-switch-heading p {
          color:#a99bb9;font-size:13px;line-height:1.7;
        }
        .afr-switch-options {display:grid;gap:13px}
        .afr-switch-card {
          display:flex;align-items:center;gap:14px;
          padding:17px;color:#fff;text-decoration:none;
          border:1px solid rgba(192,132,252,.18);
          border-radius:18px;background:linear-gradient(140deg,#21172d,#15101d);
          transition:transform .18s,border-color .18s;
        }
        .afr-switch-card:hover {
          transform:translateY(-2px);
          border-color:rgba(192,132,252,.55);
        }
        .afr-switch-icon {
          flex:0 0 47px;width:47px;height:47px;
          display:grid;place-items:center;border-radius:14px;
          color:#c084fc;background:rgba(168,85,247,.14);
        }
        .afr-switch-card.green .afr-switch-icon {
          color:#a3e635;background:rgba(132,204,22,.13);
        }
        .afr-switch-card.blue .afr-switch-icon {
          color:#60a5fa;background:rgba(59,130,246,.13);
        }
        .afr-switch-copy {flex:1;min-width:0}
        .afr-switch-copy strong {font-size:14px}
        .afr-switch-copy p {
          margin:5px 0 0;color:#a99bb9;font-size:11px;line-height:1.5;
        }
        .afr-switch-arrow {color:#c084fc}
      `}</style>

      <div className="afr-switch-inner">
        <div className="afr-switch-logo">
          <span className="afr-switch-mark">A</span>
          AFRINET
        </div>

        <header className="afr-switch-heading">
          <small>YOUR AFRINET ACCOUNT</small>
          <h1>Choose your workspace</h1>
          <p>
            Your account supports multiple activities. Select the workspace
            you want to use right now.
          </p>
        </header>

        <div className="afr-switch-options">
          {options.map(({ role, title, description, path, icon: Icon, color }) => (
            <Link
              key={role}
              to={path}
              className={`afr-switch-card ${color}`}
            >
              <span className="afr-switch-icon">
                <Icon size={22} />
              </span>
              <span className="afr-switch-copy">
                <strong>{title}</strong>
                <p>{description}</p>
              </span>
              <ArrowRight className="afr-switch-arrow" size={19} />
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

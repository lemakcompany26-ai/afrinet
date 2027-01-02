
import {
  Home,
  Search,
  ShoppingBag,
  BriefcaseBusiness,
  Store,
  Wallet,
  MessageCircle,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import type { WorkspaceRole } from "../types";

const navigation = {
  customer: [
    { label: "Home", to: "/workspace/customer", icon: Home },
    { label: "NaijaFix", to: "/naijafix", icon: Search },
    { label: "NaijaTrade", to: "/naijatrade", icon: ShoppingBag },
    { label: "Wallet", to: "/wallet", icon: Wallet },
  ],
  professional: [
    { label: "Home", to: "/workspace/professional", icon: Home },
    { label: "Services", to: "/professional/services", icon: BriefcaseBusiness },
    { label: "Messages", to: "/inbox", icon: MessageCircle },
    { label: "Earnings", to: "/wallet", icon: Wallet },
  ],
  seller: [
    { label: "Home", to: "/workspace/seller", icon: Home },
    { label: "Products", to: "/seller/products", icon: ShoppingBag },
    { label: "Store", to: "/seller/store", icon: Store },
    { label: "Earnings", to: "/wallet", icon: Wallet },
  ],
} satisfies Record<WorkspaceRole, {
  label: string;
  to: string;
  icon: typeof Home;
}[]>;

export default function WorkspaceBottomNav({
  role,
}: {
  role: WorkspaceRole;
}) {
  return (
    <nav
      className="afr-workspace-bottom-nav"
      aria-label={`${role} navigation`}
    >
      <style>{`
        .afr-workspace-bottom-nav {
          position:fixed;
          z-index:100;
          left:0;
          right:0;
          bottom:0;
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          padding:8px max(10px,env(safe-area-inset-right))
            calc(8px + env(safe-area-inset-bottom))
            max(10px,env(safe-area-inset-left));
          border-top:1px solid rgba(192,132,252,.18);
          background:rgba(17,12,25,.97);
          backdrop-filter:blur(18px);
          -webkit-backdrop-filter:blur(18px);
        }

        .afr-workspace-bottom-nav a {
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:5px;
          min-width:0;
          min-height:48px;
          padding:5px 2px;
          color:#91839f;
          text-decoration:none;
          font-size:10px;
          font-weight:800;
          white-space:nowrap;
          transition:color .2s ease;
        }

        .afr-workspace-bottom-nav a.active {
          color:#c084fc;
        }

        .afr-workspace-bottom-nav a.active svg {
          filter:drop-shadow(0 0 7px rgba(192,132,252,.5));
        }

        .afr-workspace-bottom-nav a svg {
          flex-shrink:0;
        }
      `}</style>

      {navigation[role].map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === `/workspace/${role}`}
          aria-label={label}
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <Icon size={20} strokeWidth={2.1} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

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
    {
      label: "Services",
      to: "/professional/services",
      icon: BriefcaseBusiness,
    },
    { label: "Messages", to: "/inbox", icon: MessageCircle },
    { label: "Earnings", to: "/wallet", icon: Wallet },
  ],
  seller: [
    { label: "Home", to: "/workspace/seller", icon: Home },
    { label: "Products", to: "/seller/products", icon: ShoppingBag },
    { label: "Store", to: "/seller/store", icon: Store },
    { label: "Earnings", to: "/wallet", icon: Wallet },
  ],
};

export default function WorkspaceBottomNav({
  role,
}: {
  role: WorkspaceRole;
}) {
  return (
    <nav
      className="afr-workspace-bottom-nav"
      aria-label="Workspace navigation"
    >
      <style>{`
        .afr-workspace-bottom-nav {
          position:fixed;
          z-index:50;
          left:0;
          right:0;
          bottom:0;
          display:grid;
          grid-template-columns:repeat(4,1fr);
          padding:9px max(10px,env(safe-area-inset-right))
            calc(9px + env(safe-area-inset-bottom))
            max(10px,env(safe-area-inset-left));
          border-top:1px solid rgba(192,132,252,.17);
          background:rgba(17,12,25,.96);
          backdrop-filter:blur(18px);
        }

        .afr-workspace-bottom-nav a {
          display:grid;
          justify-items:center;
          gap:5px;
          padding:6px 2px;
          color:#887b98;
          text-decoration:none;
          font-size:9px;
          font-weight:750;
        }

        .afr-workspace-bottom-nav a.active {
          color:#c084fc;
        }

        .afr-workspace-bottom-nav a.active svg {
          filter:drop-shadow(0 0 7px rgba(192,132,252,.5));
        }
      `}</style>

      {navigation[role].map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

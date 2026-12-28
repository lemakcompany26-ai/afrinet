import {
  ArrowUpRight,
  BriefcaseBusiness,
  Home,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Overview", icon: Home, end: true },
  { to: "/naijafix", label: "NaijaFix", icon: BriefcaseBusiness },
  { to: "/naijatrade", label: "NaijaTrade", icon: ShoppingBag },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark">A</span>
        <span className="brand-name">AFRINET</span>
      </NavLink>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
            {label === "NaijaFix" && <span className="nav-dot" />}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-promo">
          <div className="promo-icon"><Wallet size={18} /></div>
          <strong>One platform. More possibilities.</strong>
          <p>Discover services and products in one place.</p>
          <span className="promo-link">Explore AFRINET <ArrowUpRight size={14} /></span>
        </div>
        <div className="sidebar-version">AFRINET · Web Preview</div>
      </div>
    </aside>
  );
}

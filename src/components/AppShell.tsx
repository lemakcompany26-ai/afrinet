
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Home,
  Wrench,
  ShoppingBag,
  CalendarDays,
  UserRound,
  LogOut,
  Menu,
  X,
  MessageCircle,
  Bell,
  Wallet,
  BriefcaseBusiness,
  Store,
} from "lucide-react";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { OnlinePresenceProvider } from "./OnlinePresenceProvider";
import WorkspaceBottomNav from "../workspaces/components/WorkspaceBottomNav";
import type { WorkspaceRole } from "../workspaces/types";

function ShellContent() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const role: WorkspaceRole =
    profile?.account_role === "professional"
      ? "professional"
      : profile?.account_role === "seller"
        ? "seller"
        : "customer";

  const profileRoute =
    role === "professional"
      ? "/professional/profile"
      : role === "seller"
        ? "/seller/profile"
        : "/profile";

  const navigation =
    role === "professional"
      ? [
          { to: "/account", label: "Overview", icon: Home },
          { to: "/professional/profile", label: "My services", icon: BriefcaseBusiness },
          { to: "/bookings", label: "Bookings", icon: CalendarDays },
          { to: "/inbox", label: "Messages", icon: MessageCircle },
          { to: "/wallet", label: "Earnings", icon: Wallet },
          { to: "/notifications", label: "Notifications", icon: Bell },
        ]
      : role === "seller"
        ? [
            { to: "/account", label: "Overview", icon: Home },
            { to: "/seller/products", label: "Products", icon: ShoppingBag },
            { to: "/seller/profile", label: "My store", icon: Store },
            { to: "/naijatrade/orders", label: "Orders", icon: ShoppingBag },
            { to: "/inbox", label: "Messages", icon: MessageCircle },
            { to: "/wallet", label: "Earnings", icon: Wallet },
          ]
        : [
            { to: "/account", label: "Overview", icon: Home },
            { to: "/wallet", label: "My wallet", icon: Wallet },
            { to: "/naijafix", label: "NaijaFix", icon: Wrench },
            { to: "/naijatrade", label: "NaijaTrade", icon: ShoppingBag },
            { to: "/bookings", label: "My bookings", icon: CalendarDays },
            { to: "/inbox", label: "Messages", icon: MessageCircle },
            { to: "/notifications", label: "Notifications", icon: Bell },
            { to: "/profile", label: "My profile", icon: UserRound },
          ];

  async function handleSignOut() {
    setBusy(true);

    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`app-shell app-shell-${role}`}>
      <aside className={`app-sidebar ${menuOpen ? "open" : ""}`}>
        <Link
          to="/"
          className="app-logo"
          onClick={() => setMenuOpen(false)}
        >
          <span>A</span> AFRINET
        </Link>

        <p className="sidebar-caption">
          {role === "professional"
            ? "PROFESSIONAL WORKSPACE"
            : role === "seller"
              ? "SELLER CENTRE"
              : "CUSTOMER WORKSPACE"}
        </p>

        <nav className="sidebar-nav">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/account" || to === "/wallet"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" />
              ) : (
                (profile?.full_name || "A").slice(0, 1).toUpperCase()
              )}
            </div>

            <div>
              <strong>{profile?.full_name || "AFRINET member"}</strong>
              <span>@{profile?.username || "member"}</span>
            </div>
          </div>

          <button
            className="sidebar-link logout-button"
            onClick={handleSignOut}
            disabled={busy}
          >
            <LogOut size={17} />
            {busy ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="mobile-menu-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <span className="mobile-brand">AFRINET</span>

          <div className="topbar-actions">
            <Link
              to="/inbox"
              className="topbar-profile"
              aria-label="Messages"
            >
              <MessageCircle size={18} />
            </Link>

            <Link
              to="/notifications"
              className="topbar-profile"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>

            <Link
              to={profileRoute}
              className="topbar-profile"
              aria-label="My profile"
            >
              <UserRound size={18} />
            </Link>
          </div>
        </header>

        <div className="app-content">
          <Outlet />
        </div>

        <WorkspaceBottomNav role={role} />
      </div>
    </div>
  );
}

export default function AppShell() {
  return (
    <OnlinePresenceProvider>
      <ShellContent />
    </OnlinePresenceProvider>
  );
}

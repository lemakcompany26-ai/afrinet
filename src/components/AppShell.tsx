
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Home,
  Wrench,
  ShoppingBag,
  Wallet,
  BriefcaseBusiness,
  MessageCircle,
  TrendingUp,
  Store,
  ClipboardList,
  UserRound,
  Bell,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { OnlinePresenceProvider } from "./OnlinePresenceProvider";
import WorkspaceBottomNav from "./WorkspaceBottomNav";
import type { WorkspaceRole } from "../workspaces/types";

type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
};

const roleNavigation: Record<WorkspaceRole, NavigationItem[]> = {
  customer: [
    { label: "Overview", to: "/workspace/customer", icon: Home },
    { label: "NaijaFix", to: "/workspace/customer/naijafix", icon: Wrench },
    { label: "NaijaTrade", to: "/workspace/customer/naijatrade", icon: ShoppingBag },
    { label: "Wallet", to: "/workspace/customer/wallet", icon: Wallet },
  ],
  professional: [
    { label: "Overview", to: "/workspace/professional", icon: Home },
    { label: "My services", to: "/workspace/professional/services", icon: BriefcaseBusiness },
    { label: "Messages", to: "/workspace/professional/messages", icon: MessageCircle },
    { label: "Earnings", to: "/workspace/professional/earnings", icon: TrendingUp },
  ],
  seller: [
    { label: "Overview", to: "/workspace/seller", icon: Home },
    { label: "My store", to: "/workspace/seller/store", icon: Store },
    { label: "Orders", to: "/workspace/seller/orders", icon: ClipboardList },
    { label: "Earnings", to: "/workspace/seller/earnings", icon: TrendingUp },
  ],
};

function isWorkspaceRole(value: string | undefined): value is WorkspaceRole {
  return value === "customer" || value === "professional" || value === "seller";
}

function ShellContent() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const role = isWorkspaceRole(profile?.account_role)
    ? profile.account_role
    : null;

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);

    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("AFRINET sign out failed:", error);
      setSigningOut(false);
    }
  }

  if (!role) {
    return (
      <div className="app-shell">
        <main className="app-content">
          <div className="workspace-role-required">
            <h2>Choose your workspace</h2>
            <p>Your account needs an active workspace role before navigation can load.</p>
            <Link to="/workspace/switch">Continue to workspace selection</Link>
          </div>
        </main>
      </div>
    );
  }

  const items = roleNavigation[role];

  return (
    <div className="app-shell workspace-app-shell">
      <aside className={`app-sidebar ${menuOpen ? "open" : ""}`}>
        <Link
          to="/"
          className="app-logo"
          onClick={() => setMenuOpen(false)}
        >
          <span>A</span> AFRINET
        </Link>

        <p className="sidebar-caption">{role.toUpperCase()} WORKSPACE</p>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === `/workspace/${role}`}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `sidebar-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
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

            <div className="sidebar-user-details">
              <strong>{profile?.full_name || "AFRINET member"}</strong>
              <span>@{profile?.username || "member"}</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-link logout-button"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <LogOut size={17} />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="mobile-menu-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link to={`/workspace/${role}`} className="mobile-brand">
            AFRINET
          </Link>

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
              to="/profile"
              className="topbar-profile"
              aria-label="My profile"
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" />
              ) : (
                <UserRound size={18} />
              )}
            </Link>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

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

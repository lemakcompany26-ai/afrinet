
import type { ReactNode } from "react";
import {
  Bell,
  Search,
  Settings,
  UserRound,
  Store,
  BriefcaseBusiness,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { WorkspaceRole } from "../types";
import WorkspaceBottomNav from "./WorkspaceBottomNav";

interface Props {
  role: WorkspaceRole;
  title: string;
  greeting: string;
  avatarUrl?: string | null;
  children: ReactNode;
}

const profileRoutes: Record<WorkspaceRole, string> = {
  customer: "/profile",
  professional: "/professional/services",
  seller: "/seller/store",
};

const profileLabels: Record<WorkspaceRole, string> = {
  customer: "Edit customer profile",
  professional: "Manage professional profile",
  seller: "Manage seller store",
};

const roleIcons = {
  customer: UserRound,
  professional: BriefcaseBusiness,
  seller: Store,
};

export default function WorkspaceShell({
  role,
  title,
  greeting,
  avatarUrl,
  children,
}: Props) {
  const profileRoute = profileRoutes[role];
  const ProfileIcon = roleIcons[role];

  return (
    <div className="afr-workspace">
      <style>{`
        .afr-workspace {
          min-height:100vh;
          padding:0 0 calc(82px + env(safe-area-inset-bottom));
          color:#fff;
          background:
            radial-gradient(ellipse at 90% 0%,rgba(139,92,246,.13),transparent 34%),
            #0d0914;
        }

        .afr-workspace-inner {
          width:min(1180px,100%);
          padding:18px 15px 30px;
          margin:0 auto;
        }

        .afr-workspace-topbar {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:24px;
        }

        .afr-workspace-brand {
          display:flex;
          align-items:center;
          gap:10px;
          color:#fff;
          font-size:19px;
          font-weight:950;
          letter-spacing:-.7px;
          text-decoration:none;
        }

        .afr-workspace-brand-mark {
          display:grid;
          place-items:center;
          width:37px;
          height:37px;
          color:#fff;
          border-radius:12px;
          background:linear-gradient(135deg,#a855f7,#6d28d9);
          box-shadow:0 8px 25px rgba(124,58,237,.25);
        }

        .afr-workspace-tools {
          display:flex;
          align-items:center;
          gap:7px;
        }

        .afr-workspace-icon-button {
          display:grid;
          place-items:center;
          width:39px;
          height:39px;
          color:#e9ddf7;
          border:1px solid rgba(192,132,252,.18);
          border-radius:13px;
          background:#1a1323;
          text-decoration:none;
          cursor:pointer;
        }

        .afr-workspace-icon-button:hover {
          color:#fff;
          border-color:rgba(192,132,252,.55);
        }

        .afr-workspace-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:15px;
          margin-bottom:23px;
        }

        .afr-workspace-eyebrow {
          color:#bd8af4;
          font-size:10px;
          font-weight:900;
          letter-spacing:1.5px;
          text-transform:uppercase;
        }

        .afr-workspace-heading h1 {
          margin:8px 0 5px;
          color:#fff;
          font-size:clamp(23px,5vw,32px);
          letter-spacing:-1.1px;
        }

        .afr-workspace-heading p {
          margin:0;
          color:#a99bb8;
          font-size:12px;
        }

        .afr-workspace-avatar {
          flex:0 0 52px;
          display:grid;
          place-items:center;
          width:52px;
          height:52px;
          overflow:hidden;
          color:#fff;
          border:2px solid rgba(192,132,252,.55);
          border-radius:50%;
          background:#30203f;
          font-size:19px;
          font-weight:900;
          text-decoration:none;
        }

        .afr-workspace-avatar img {
          width:100%;
          height:100%;
          object-fit:cover;
        }

        .afr-workspace-profile-link {
          display:inline-flex;
          align-items:center;
          gap:7px;
          margin-top:12px;
          color:#d8b4fe;
          font-size:11px;
          font-weight:850;
          text-decoration:none;
        }

        .afr-workspace-section {
          margin:23px 0;
        }

        .afr-workspace-section-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:13px;
        }

        .afr-workspace-section-heading h2 {
          margin:0;
          color:#fff;
          font-size:16px;
        }

        .afr-workspace-section-heading p {
          margin:5px 0 0;
          color:#9f91ad;
          font-size:11px;
        }

        .afr-workspace-section-heading a {
          color:#c084fc;
          text-decoration:none;
          font-size:11px;
          font-weight:800;
        }

        .afr-workspace-grid,
        .afr-workspace-action-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:11px;
        }

        .afr-workspace-panel {
          padding:16px;
          border:1px solid rgba(192,132,252,.16);
          border-radius:17px;
          background:linear-gradient(145deg,#21172d,#15101d);
        }

        .afr-workspace-error {
          padding:13px;
          margin:12px 0;
          color:#fecaca;
          border:1px solid rgba(248,113,113,.25);
          border-radius:12px;
          background:rgba(127,29,29,.15);
          font-size:12px;
        }

        .afr-workspace-loading {
          padding:22px;
          color:#b9a8ca;
          text-align:center;
          font-size:12px;
        }

        @media(min-width:700px) {
          .afr-workspace-inner {
            padding:30px 28px 45px;
          }

          .afr-workspace-grid,
          .afr-workspace-action-grid {
            grid-template-columns:repeat(4,minmax(0,1fr));
          }
        }
      `}</style>

      <div className="afr-workspace-inner">
        <header className="afr-workspace-topbar">
          <Link to="/account" className="afr-workspace-brand">
            <span className="afr-workspace-brand-mark">A</span>
            AFRINET
          </Link>

          <div className="afr-workspace-tools">
            <Link
              to={role === "professional" ? "/naijafix" : "/naijatrade"}
              className="afr-workspace-icon-button"
              aria-label="Explore marketplace"
            >
              <Search size={18} />
            </Link>

            <Link
              to="/notifications"
              className="afr-workspace-icon-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>

            <Link
              to={profileRoute}
              className="afr-workspace-icon-button"
              aria-label={profileLabels[role]}
              title={profileLabels[role]}
            >
              <ProfileIcon size={18} />
            </Link>

            <Link
              to="/workspace/settings"
              className="afr-workspace-icon-button"
              aria-label="Account settings"
            >
              <Settings size={18} />
            </Link>
          </div>
        </header>

        <div className="afr-workspace-heading">
          <div>
            <span className="afr-workspace-eyebrow">{title}</span>
            <h1>{greeting}</h1>
            <p>Your AFRINET activity, all in one place.</p>

            <Link
              to={profileRoute}
              className="afr-workspace-profile-link"
            >
              <ProfileIcon size={15} />
              {profileLabels[role]}
            </Link>
          </div>

          <Link
            to={profileRoute}
            className="afr-workspace-avatar"
            aria-label={profileLabels[role]}
            title={profileLabels[role]}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Your profile" />
            ) : (
              greeting.trim().charAt(0).toUpperCase() || "A"
            )}
          </Link>
        </div>

        {children}
      </div>

      <WorkspaceBottomNav role={role} />
    </div>
  );
}

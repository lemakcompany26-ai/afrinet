
import type { ReactNode } from "react";
import {
  Bell,
  Search,
  Settings,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { WorkspaceRole } from "../types";

interface Props {
  role: WorkspaceRole;
  title: string;
  greeting: string;
  avatarUrl?: string | null;
  children: ReactNode;
}

const roleRoutes: Record<
  WorkspaceRole,
  {
    home: string;
    marketplace: string;
    notifications: string;
    settings: string;
  }
> = {
  customer: {
    home: "/workspace/customer",
    marketplace: "/workspace/customer/naijatrade",
    notifications: "/workspace/customer/notifications",
    settings: "/workspace/customer/settings",
  },
  professional: {
    home: "/workspace/professional",
    marketplace: "/workspace/professional/services",
    notifications: "/workspace/professional/notifications",
    settings: "/workspace/professional/settings",
  },
  seller: {
    home: "/workspace/seller",
    marketplace: "/workspace/seller/store",
    notifications: "/workspace/seller/notifications",
    settings: "/workspace/seller/settings",
  },
};

export default function WorkspaceShell({
  role,
  title,
  greeting,
  avatarUrl,
  children,
}: Props) {
  const routes = roleRoutes[role];

  return (
    <div className="afr-workspace">
      <style>{`
        .afr-workspace {
          min-height:100vh;
          padding:0 0 35px;
          color:#fff;
          background:
            radial-gradient(
              ellipse at 90% 0%,
              rgba(139,92,246,.13),
              transparent 34%
            ),
            #0d0914;
        }

        .afr-workspace-inner {
          width:min(1180px,100%);
          padding:22px 18px 35px;
          margin:0 auto;
        }

        .afr-workspace-topbar {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          margin-bottom:25px;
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
          gap:8px;
        }

        .afr-workspace-icon-button {
          display:grid;
          place-items:center;
          width:40px;
          height:40px;
          color:#e9ddf7;
          border:1px solid rgba(192,132,252,.18);
          border-radius:13px;
          background:#1a1323;
          text-decoration:none;
          cursor:pointer;
          transition:
            color .2s ease,
            border-color .2s ease,
            transform .2s ease;
        }

        .afr-workspace-icon-button:hover {
          color:#fff;
          border-color:rgba(192,132,252,.55);
          transform:translateY(-1px);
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
          flex:0 0 51px;
          width:51px;
          height:51px;
          overflow:hidden;
          display:grid;
          place-items:center;
          color:#fff;
          border:2px solid rgba(192,132,252,.5);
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

        @media(max-width:380px) {
          .afr-workspace-inner {
            padding-right:13px;
            padding-left:13px;
          }

          .afr-workspace-brand {
            font-size:17px;
          }

          .afr-workspace-tools {
            gap:6px;
          }

          .afr-workspace-icon-button {
            width:36px;
            height:36px;
          }
        }
      `}</style>

      <div className="afr-workspace-inner">
        <header className="afr-workspace-topbar">
          <Link
            to={routes.home}
            className="afr-workspace-brand"
            aria-label={`${title} home`}
          >
            <span className="afr-workspace-brand-mark">A</span>
            AFRINET
          </Link>

          <div className="afr-workspace-tools">
            <Link
              to={routes.marketplace}
              className="afr-workspace-icon-button"
              aria-label="Explore"
            >
              <Search size={18} />
            </Link>

            <Link
              to={routes.notifications}
              className="afr-workspace-icon-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>

            <Link
              to={routes.settings}
              className="afr-workspace-icon-button"
              aria-label="Workspace settings"
            >
              <Settings size={18} />
            </Link>
          </div>
        </header>

        <div className="afr-workspace-heading">
          <div>
            <span className="afr-workspace-eyebrow">
              {title}
            </span>

            <h1>{greeting}</h1>

            <p>
              Your AFRINET activity, all in one place.
            </p>
          </div>

          <Link
            to={routes.settings}
            className="afr-workspace-avatar"
            aria-label="Open workspace settings"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Profile" />
            ) : (
              greeting.trim().charAt(0).toUpperCase() || "A"
            )}
          </Link>
        </div>

        {children}
      </div>
    </div>
  );
}

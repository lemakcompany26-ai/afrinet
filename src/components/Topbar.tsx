import { Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageNames: Record<string, string> = {
  "/": "Overview",
  "/naijafix": "NaijaFix",
  "/naijatrade": "NaijaTrade",
};

export default function Topbar() {
  const location = useLocation();
  const pageName = pageNames[location.pathname] ?? "AFRINET";

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <span className="topbar-eyebrow">YOUR AFRINET WORKSPACE</span>
        <h1>{pageName}</h1>
      </div>

      <div className="topbar-actions">
        <label className="search-box">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search AFRINET"
            aria-label="Search AFRINET"
          />
          <kbd>/</kbd>
        </label>

        <button
          className="icon-button"
          type="button"
          aria-label="Notifications"
          title="Notifications will be enabled in a later integration step"
        >
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div className="user-avatar" aria-label="Guest profile">G</div>
      </div>
    </header>
  );
}

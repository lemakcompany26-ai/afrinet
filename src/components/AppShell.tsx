import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar />
        <main className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>AFRINET</span>
          <span>Connecting people, services and businesses across Nigeria.</span>
        </footer>
      </div>
    </div>
  );
}

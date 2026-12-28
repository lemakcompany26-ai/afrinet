import { NavLink, Outlet } from 'react-router-dom';
import { Bell, MessageCircle, UserRound } from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function SocialLayout() {
  return (
    <div className="social-layout">
      <header className="social-topbar">
        <NavLink to="/" className="social-logo">
          <span>A</span> AFRINET
        </NavLink>

        <nav>
          <NavLink to="/messages"><MessageCircle size={18} /> Messages</NavLink>
          <NavLink to="/notifications"><Bell size={18} /> Notifications</NavLink>
          <NavLink to="/profile"><UserRound size={18} /> Profile</NavLink>
        </nav>

        <NotificationBell />
      </header>

      <div className="social-content">
        <Outlet />
      </div>
    </div>
  );
}

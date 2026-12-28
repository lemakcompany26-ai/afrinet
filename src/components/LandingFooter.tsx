import { Link } from 'react-router-dom';

export default function LandingFooter() {
  return (
    <footer className="af-footer">
      <div className="af-footer-main">
        <div className="af-footer-brand">
          <Link to="/" className="af-brand">
            <span className="af-brand-mark">A</span>
            <span>AFRINET</span>
          </Link>
          <p>Connecting people, professionals, products and businesses.</p>
        </div>

        <div className="af-footer-column">
          <strong>Explore</strong>
          <Link to="/naijafix">NaijaFix</Link>
          <Link to="/naijatrade">NaijaTrade</Link>
        </div>

        <div className="af-footer-column">
          <strong>Account</strong>
          <Link to="/signin">Log in</Link>
          <Link to="/signup">Create account</Link>
          <Link to="/account">My account</Link>
        </div>
      </div>

      <div className="af-footer-bottom">
        <span>© {new Date().getFullYear()} AFRINET. All rights reserved.</span>
        <span>Built to connect opportunities.</span>
      </div>
    </footer>
  );
}

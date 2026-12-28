import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="af-header">
      <Link to="/" className="af-brand">
        <span className="af-brand-mark">A</span>
        <span>AFRINET</span>
      </Link>

      <nav className={`af-nav ${menuOpen ? 'af-nav-open' : ''}`}>
        <a href="#naijafix" onClick={() => setMenuOpen(false)}>NaijaFix</a>
        <a href="#naijatrade" onClick={() => setMenuOpen(false)}>NaijaTrade</a>
        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
        <Link to="/signin" onClick={() => setMenuOpen(false)}>Log in</Link>
        <Link className="af-nav-cta" to="/signup" onClick={() => setMenuOpen(false)}>
          Get started <ArrowUpRight size={16} />
        </Link>
      </nav>

      <button
        className="af-menu-toggle"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  );
}

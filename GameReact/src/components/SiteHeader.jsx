import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shared top bar for the homepage and the About page.
function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const isAdmin = user?.role === 'admin'; // change if your user object marks admins differently

  const [showLogout, setShowLogout] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!showLogout) return undefined;
    const onKey = (e) => e.key === 'Escape' && setShowLogout(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [showLogout]);

  // close the mobile menu when the window grows to laptop size
  useEffect(() => {
    const onResize = () => window.innerWidth > 900 && setMenuOpen(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const savedHref = user ? '/buildpc?tab=saved' : '/login';

  // On the homepage these scroll in place; on other pages they go back to the homepage section.
  const jump = (hash, label) => (onHome
    ? <a href={`#${hash}`} onClick={closeMenu}>{label}</a>
    : <Link to={`/#${hash}`} onClick={closeMenu}>{label}</Link>);

  return (
    <>
      <header className="gz-nav">
        {onHome
          ? <a href="#home" className="gz-logo" onClick={closeMenu}>GAME<span>ZONE</span></a>
          : <Link to="/" className="gz-logo" onClick={closeMenu}>GAME<span>ZONE</span></Link>}

        <button type="button" className="gz-menu-toggle" aria-expanded={menuOpen}
          aria-controls="gz-panel" onClick={() => setMenuOpen((o) => !o)}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav id="gz-panel" className={`gz-panel ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          <div className="gz-links">
            {jump('home', 'Home')}
            {jump('loadout', 'Components')}
            <Link to="/buildpc" onClick={closeMenu}>Build PC</Link>
            {isAdmin && <Link to="/admin" onClick={closeMenu}>Admin dashboard</Link>}
            <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          </div>
          <div className="gz-auth">
            {user ? (
              <>
                <span className="gz-player"><i aria-hidden="true" />{user.username}</span>
                <button type="button" className="gz-btn gz-btn-solid" onClick={() => setShowLogout(true)}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="gz-btn gz-btn-text" onClick={closeMenu}>Login</Link>
                <Link to="/register" className="gz-btn gz-btn-solid" onClick={closeMenu}>Register</Link>
              </>
            )}
            <Link to={savedHref} className="gz-btn gz-btn-ghost" onClick={closeMenu}>Saved builds</Link>
          </div>
        </nav>
      </header>

      {showLogout && (
        <div className="gz-overlay" onClick={() => setShowLogout(false)}>
          <div className="gz-modal" role="dialog" aria-modal="true" aria-labelledby="gz-lo"
            onClick={(e) => e.stopPropagation()}>
            <h2 id="gz-lo">Log out of GameZone?</h2>
            <p>Your saved plans will be here when you come back.</p>
            <div className="gz-modal-actions">
              <button type="button" className="gz-btn gz-btn-ghost" autoFocus onClick={() => setShowLogout(false)}>Cancel</button>
              <button type="button" className="gz-btn gz-btn-solid"
                onClick={() => { logout(); setShowLogout(false); closeMenu(); navigate('/'); }}>
                Yes, log out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SiteHeader;

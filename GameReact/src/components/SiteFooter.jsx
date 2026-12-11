import { Link, useLocation } from 'react-router-dom';

function SiteFooter() {
  const { pathname } = useLocation();
  return (
    <footer className="gz-footer">
      {pathname === '/'
        ? <a href="#home" className="gz-logo">GAME<span>ZONE</span></a>
        : <Link to="/" className="gz-logo">GAME<span>ZONE</span></Link>}
      <p>Build it. Match it. Game on.</p>
      <p className="gz-copy">© 2026 GameZone. Built for gamers.</p>
    </footer>
  );
}

export default SiteFooter;

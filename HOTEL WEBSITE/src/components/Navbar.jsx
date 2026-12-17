import { useEffect, useState } from 'react';

export default function Navbar({ user, onOpenAuth, onOpenBookings, onOpenAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <a className="brand" href="#home" onClick={closeMenu} aria-label="Aurelia Grand Hotel home">
        <span className="brand-mark">A</span>
        <span><strong>AURELIA</strong><small>GRAND HOTEL</small></span>
      </a>
      <button className={`menu-toggle ${open ? 'active' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
        <span /><span /><span />
      </button>
      <nav className={open ? 'nav-open' : ''} aria-label="Main navigation">
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#about" onClick={closeMenu}>About</a>
        <a href="#rooms" onClick={closeMenu}>Rooms</a>
        <a href="#services" onClick={closeMenu}>Services</a>
        <a href="#contact" onClick={closeMenu}>Contact</a>
        <div className="mobile-nav-actions">
          {user ? (
            <>
              <button onClick={() => { closeMenu(); onOpenBookings(); }}>My Stays</button>
              {user.role === 'admin' && <button onClick={() => { closeMenu(); onOpenAdmin(); }}>Manage</button>}
              <button onClick={() => { closeMenu(); onLogout(); }}>Sign out</button>
            </>
          ) : (
            <>
              <button onClick={() => { closeMenu(); onOpenAuth('login'); }}>Login</button>
              <button onClick={() => { closeMenu(); onOpenAuth('register'); }}>Register</button>
            </>
          )}
        </div>
      </nav>
      <div className="nav-actions">
        {user ? (
          <>
            <button className="text-button" onClick={onOpenBookings}>My Stays</button>
            {user.role === 'admin' && <button className="text-button" onClick={onOpenAdmin}>Manage</button>}
            <button className="text-button" onClick={onLogout}>Sign out</button>
          </>
        ) : (
          <>
            <button className="text-button" onClick={() => onOpenAuth('login')}>Login</button>
            <button className="text-button" onClick={() => onOpenAuth('register')}>Register</button>
          </>
        )}
        <a className="button button-gold nav-book" href="#booking" onClick={closeMenu}>Book Now</a>
      </div>
    </header>
  );
}

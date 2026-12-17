export default function SiteFooter() {
  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <a className="brand" href="#home">
            <span className="brand-mark">A</span>
            <span><strong>AURELIA</strong><small>GRAND HOTEL</small></span>
          </a>
          <p>An intimate expression of modern luxury, graceful hospitality, and unforgettable stays.</p>
        </div>
        <div><h3>Explore</h3><a href="#about">About</a><a href="#rooms">Rooms & Suites</a><a href="#services">Facilities</a><a href="#contact">Contact</a></div>
        <div><h3>Stay</h3><a href="#booking">Reservations</a><a href="#gallery">Gallery</a><a href="#contact">Special requests</a></div>
        <div><h3>Contact</h3><p>[Hotel phone number]</p><p>[Hotel email address]</p><p>[Hotel address]</p></div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Aurelia Grand Hotel. All rights reserved.</span>
        <div><a href="#home">Privacy</a><a href="#home">Terms</a></div>
      </div>
    </footer>
  );
}

export function SiteNav() {
  return (
    <header className="nv-nav">
      <a className="nv-nav__brand" href="#district" aria-label="Dreamland Developers, back to top">
        <img src="assets/brand/mark.png" alt="" width={28} height={28} />
        <span>Dreamland Developers</span>
      </a>
      <nav className="nv-nav__links" aria-label="Main">
        <a href="#residences">Explore</a>
        <a href="#city">City</a>
        <a href="#masterplan">Masterplan</a>
      </nav>
      <a className="nv-cta-nav" href="#visit">
        <span>Book a visit</span>
      </a>
    </header>
  );
}

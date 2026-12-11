const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "#residences", label: "Floors and homes" },
      { href: "#city", label: "City systems" },
      { href: "#masterplan", label: "Masterplan" },
    ],
  },
  {
    title: "The district",
    links: [
      { href: "#district", label: "The film" },
      { href: "#residences", label: "Three towers" },
      { href: "#masterplan", label: "Twelve acre park" },
    ],
  },
  {
    title: "Visit",
    links: [
      { href: "#visit", label: "Book a visit" },
      { href: "#visit", label: "Tours by appointment" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="nv-footer">
      <div className="nv-footer__close">
        <p className="nv-footer__line">See the city from your own floor.</p>
        <a className="nv-cta-floor" href="#visit">
          Book a visit
          <span aria-hidden="true" className="nv-cta-floor__arrow">→</span>
        </a>
      </div>

      <div className="nv-footer__grid">
        <div className="nv-footer__brand">
          <img src="assets/brand/mark.png" alt="" width={28} height={28} />
          <p className="nv-footer__name">Dreamland Developers</p>
          <p className="nv-footer__about">
            Three residential towers on a twelve acre park, with a tram at the door and a grid that runs on the sun.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} className="nv-footer__col" aria-label={col.title}>
            <p className="nv-footer__title">{col.title}</p>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <p className="nv-footer__mark" aria-hidden="true">Dreamland</p>

      <div className="nv-footer__base">
        <p>© {new Date().getFullYear()} Dreamland Developers</p>
        <p>Plans, prices and availability shown here are illustrative.</p>
        <a href="#district">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}

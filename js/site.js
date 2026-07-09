function renderSiteHeader(activePage) {
  const pages = [
    { href: 'index.html', label: 'Accueil', id: 'home' },
    { href: 'reservation.html', label: 'Réserver', id: 'booking' },
    { href: 'index.html#services', label: 'Tarifs', id: 'services' },
    { href: 'index.html#contact', label: 'Contact', id: 'contact' },
  ];

  const navLinks = pages
    .map((p) => `<a href="${p.href}" class="${activePage === p.id ? 'active' : ''}">${p.label}</a>`)
    .join('');

  return `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="logo">
          Kapli
          <span>Voyance & Guidance</span>
        </a>
        <button class="nav-toggle" aria-label="Menu" onclick="document.querySelector('.nav').classList.toggle('open')">☰</button>
        <nav class="nav" aria-label="Navigation principale">
          ${navLinks}
          <a href="reservation.html" class="btn btn-primary btn-sm">Prendre rendez-vous</a>
        </nav>
      </div>
    </header>
  `;
}

function renderSiteFooter() {
  const { site, services } = KAPLI_CONFIG;
  const serviceLinks = services
    .map((s) => `<li><a href="reservation.html?service=${s.id}">${s.name} — ${s.price} €</a></li>`)
    .join('');

  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <h4>${site.name}</h4>
            <p class="text-muted">Guidance spirituelle bienveillante pour éclairer votre chemin de vie.</p>
          </div>
          <div>
            <h4>Consultations</h4>
            <ul>${serviceLinks}</ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href="mailto:${site.email}">${site.email}</a></li>
              <li><a href="tel:${site.phone.replace(/\s/g, '')}">${site.phone}</a></li>
            </ul>
          </div>
          <div>
            <h4>Liens utiles</h4>
            <ul>
              <li><a href="reservation.html">Réserver en ligne</a></li>
              <li><a href="index.html#faq">Questions fréquentes</a></li>
              <li><a href="admin/" rel="nofollow">Administration</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© ${new Date().getFullYear()} Kapli — Tous droits réservés. Les consultations de voyance ne remplacent pas un avis médical ou juridique.</p>
        </div>
      </div>
    </footer>
  `;
}

function injectJsonLd() {
  const { site, services } = KAPLI_CONFIG;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    description: site.tagline,
    url: site.url,
    email: site.email,
    telephone: site.phone,
    priceRange: '€€',
    areaServed: { '@type': 'Country', name: 'France' },
    serviceType: 'Voyance et guidance spirituelle',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Consultations de voyance',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.name,
          description: s.description,
        },
        price: s.price,
        priceCurrency: s.currency,
      })),
    },
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

document.addEventListener('DOMContentLoaded', () => {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');
  if (headerEl) headerEl.innerHTML = renderSiteHeader(headerEl.dataset.active);
  if (footerEl) footerEl.innerHTML = renderSiteFooter();
  injectJsonLd();
});

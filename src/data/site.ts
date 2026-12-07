// Business details shown across the site (same values as the original Lovable build).
export const site = {
  name: 'Zville Mortgage',
  officer: 'Josh Spiegel',
  officerNmls: '1750676',
  company: 'Cornerstone First Mortgage',
  phone: '(317) 513-3306',
  phoneHref: 'tel:+13175133306',
  email: 'jspiegel@cfmtg.com',
  hours: 'Mon–Fri 7am–7pm · Sat 8am–5pm',
  street: '410 W Oak St, Suite 8B',
  city: 'Zionsville',
  zip: '46077',
  applyUrl: 'https://portal.myhometrac.com/homehub/signup/jspiegel@cfmtg.com',
};

// Desktop navigation, in order. The phone menu adds Contact at the end.
export const nav = [
  { to: '/flexline', label: 'Flexline' },
  { to: '/loan-programs', label: 'Loan Programs' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/zionsville', label: 'Living in Zionsville' },
  { to: '/community', label: 'Community' },
  { to: '/partners', label: 'Local Partners' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/about', label: 'About' },
];

export const footerLinks = [
  { to: '/about', label: 'About Josh' },
  { to: '/loan-programs', label: 'Loan Options' },
  { to: '/flexline', label: 'Cornerstone Flexline' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/community', label: 'Community' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
];

export const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MortgageBroker',
  name: 'Zville Mortgage — Cornerstone First Mortgage',
  telephone: '(317) 513-3306',
  email: 'jspiegel@cfmtg.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '410 W Oak St, Suite 8B',
    addressLocality: 'Zionsville',
    addressRegion: 'IN',
    postalCode: '46077',
    addressCountry: 'US',
  },
  areaServed: ['Zionsville, IN', 'Whitestown, IN', 'Boone County, IN', 'Carmel, IN', 'Indianapolis, IN'],
  openingHours: 'Mo-Fr 08:30-17:30',
};

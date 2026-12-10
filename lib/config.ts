export const siteConfig = {
  name: 'Net Sourire',
  slogan: 'Votre sourire est notre priorité.',
  description:
    'Cabinet dentaire Net Sourire à Pointe-Noire (République du Congo) : soins dentaires complets — détartrage, implants, orthodontie, urgences. Prenez rendez-vous en ligne.',
  url: 'https://net-sourire.vercel.app',
  email: 'contact@net-sourire.com',
  phone: '+242 00 00 00 00',
  address: 'Pointe-Noire, République du Congo',
  whatsapp: 'https://wa.me/242000000000',
  keywords: [
    'cabinet dentaire',
    'Pointe-Noire',
    'dentiste',
    'détartrage',
    'implants dentaires',
    'orthodontie',
    'urgence dentaire',
    'République du Congo',
    'Net Sourire',
  ],
};

export type NavLink = {
  href: string;
  label: string;
};

export const navLinks: NavLink[] = [
  { href: '/', label: 'Accueil' },
  { href: '/services', label: 'Services' },
  { href: '/equipe', label: 'Équipe' },
  { href: '/galerie', label: 'Galerie' },
  { href: '/temoignages', label: 'Témoignages' },
  { href: '/tarifs', label: 'Tarifs' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

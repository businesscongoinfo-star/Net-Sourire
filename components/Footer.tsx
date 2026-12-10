import Link from 'next/link';
import { navLinks, siteConfig } from '@/lib/config';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Colonne marque */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <img src="/images/logo.png" alt={siteConfig.name} className="h-9 w-9 rounded-lg" />
              <span className="text-lg font-bold text-white">{siteConfig.name}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-400">
              {siteConfig.slogan} Cabinet dentaire moderne à Pointe-Noire,
              à votre service pour tous vos soins dentaires.
            </p>
            <a
              href={siteConfig.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand-green hover:underline"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 1.76.47 3.38 1.29 4.73L2 22l5.53-1.29c1.35.67 2.97 1.06 4.47 1.06 5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.84 0-3.56-.49-5.14-1.34l-.33-.19-3.16.83.83-3.12-.2-.33A8.01 8.01 0 014 12c0-3.86 3.14-7 7-7s7 3.14 7 7-3.14 7-7 7z" />
              </svg>
              {siteConfig.phone}
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Navigation</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {navLinks.slice(0, 5).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 transition-colors hover:text-brand-green"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/patient"
                  className="text-gray-400 transition-colors hover:text-brand-green"
                >
                  Espace patient
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-400">
              <li>📍 {siteConfig.address}</li>
              <li>
                📞 <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="hover:text-brand-green">{siteConfig.phone}</a>
              </li>
              <li>
                ✉️ <a href={`mailto:${siteConfig.email}`} className="hover:text-brand-green">{siteConfig.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          © {year} {siteConfig.name}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}

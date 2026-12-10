import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-brand-light via-white to-brand-blue/5 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800"
    >
      {/* décor */}
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-green/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-blue/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Texte */}
          <div className="prose-brand">
            <span className="inline-flex items-center rounded-full bg-brand-green/10 px-4 py-1.5 text-sm font-medium text-brand-green">
              📍 Pointe-Noire · Cabinet dentaire moderne
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
              Votre sourire est <span className="text-brand-blue dark:text-brand-green">notre priorité</span>
            </h1>
            <p className="mt-5 text-lg text-gray-600 dark:text-gray-300">
              {siteConfig.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/contact" className="btn-primary">
                Prendre rendez-vous
              </Link>
              <Link href="/services" className="btn-outline">
                En savoir plus
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">✅ Urgences 24h/7</span>
              <span className="flex items-center gap-1.5">🦷 Soins complets</span>
              <span className="flex items-center gap-1.5">⭐ Équipe certifiée</span>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="absolute inset-0 -z-10 mx-auto max-w-md rotate-3 rounded-3xl bg-brand-blue/10" />
            <img
              src="/images/dentiste.png"
              alt="Équipe du cabinet dentaire Net Sourire"
              className="mx-auto max-w-md rounded-3xl shadow-xl ring-1 ring-gray-200"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

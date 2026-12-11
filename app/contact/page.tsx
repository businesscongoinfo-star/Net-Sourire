import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';
import { siteConfig } from '@/lib/config';
import ContactForm from '@/components/contact/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contactez le cabinet dentaire Net Sourire à Pointe-Noire : rendez-vous, urgences, informations. Adresse, téléphone, WhatsApp et carte.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const { data } = await supabaseServer
    .from('admin_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  const settings = data;

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Contactez-nous</h1>
          <p className="text-lg">
            Une question, un rendez-vous ou une urgence ? Nous sommes à votre écoute.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Formulaire */}
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Envoyez-nous un message
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Nous vous répondrons dans les plus brefs délais.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          {/* Infos de contact */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Informations
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <span aria-hidden="true">📍</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Adresse</p>
                    <p className="text-gray-600 dark:text-gray-400">
                      {settings?.cabinet_address || siteConfig.address}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden="true">📞</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Téléphone</p>
                    <a
                      href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
                      className="text-brand-blue dark:text-brand-green"
                    >
                      {siteConfig.phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden="true">✉️</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Email</p>
                    <a href={`mailto:${siteConfig.email}`} className="text-brand-blue dark:text-brand-green">
                      {siteConfig.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden="true">🕐</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Horaires</p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Lundi à Vendredi : 08h00 - 18h00
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">Urgences : 24h/24</p>
                  </div>
                </li>
              </ul>
            </div>

            <a
              href={siteConfig.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="card flex items-center gap-4 bg-green-50 ring-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:ring-green-800"
            >
              <span className="text-3xl" aria-hidden="true">💬</span>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Discuter sur WhatsApp</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Réponse rapide aux messages
                </p>
              </div>
            </a>

            {/* Carte */}
            <div className="card overflow-hidden p-0">
              <div className="aspect-[4/3] w-full">
                <iframe
                  title="Carte du cabinet Net Sourire"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=11.83%2C-4.81%2C11.90%2C-4.76&layer=mapnik&marker=-4.7832,11.8658`}
                  className="h-full w-full"
                  loading="lazy"
                  aria-label="Localisation du cabinet Net Sourire sur la carte"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Tous les services du cabinet dentaire Net Sourire : détartrage, implants, orthodontie, urgences, blanchement, pédodontie et plus. Pointe-Noire.',
  alternates: { canonical: '/services' },
};

const icons: Record<string, string> = {
  'Détartrage': '🪥',
  'Implants': '🦷',
  'Orthodontie': '😁',
  'Urgences': '🚑',
  'Blanchement': '✨',
  'Convention': '📋',
  'Pédodontie': '🧒',
  'Parodontologie': '🛡️',
  'Chirurgie': '⚕️',
  'Prothèse': '🦷',
};

export default async function ServicesPage() {
  const { data } = await supabaseServer
    .from('services')
    .select('*')
    .order('id', { ascending: true });

  const services = data ?? [];

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Nos services dentaires</h1>
          <p className="text-lg">
            Du simple contrôle au soin le plus complexe, notre équipe met son savoir-faire
            à votre service pour préserver et embellir votre sourire.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service: { id: number; name: string; description: string }) => (
            <div key={service.id} className="card">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/10 text-2xl">
                {icons[service.name] || '🦷'}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                {service.name}
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-brand-light p-8 text-center dark:bg-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Un doute sur le soin qui vous convient ?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-gray-600 dark:text-gray-300">
            Contactez-nous pour un diagnostic personnalisé et un devis adapté.
          </p>
          <a href="/contact" className="btn-primary mt-6">
            Nous consulter
          </a>
        </div>
      </div>
    </div>
  );
}

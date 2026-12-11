import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';

export const metadata: Metadata = {
  title: 'Tarifs',
  description:
    'Tarifs des soins dentaires du cabinet Net Sourire à Pointe-Noire : détartrage, implants, orthodontie et autres prestations. Devis personnalisé.',
  alternates: { canonical: '/tarifs' },
};

export default async function TarifsPage() {
  const { data } = await supabaseServer
    .from('pricing')
    .select('*')
    .order('price', { ascending: true });

  const tarifs = data ?? [];

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Tarifs des soins</h1>
          <p className="text-lg">
            Des prix transparents pour une prise en charge claire. Les tarifs ci-dessous
            sont indicatifs ; un devis personnalisé vous est remis lors de la consultation.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tarifs.map((item: {
            id: number;
            name: string;
            description?: string | null;
            price: string;
            category?: string | null;
          }) => (
            <div key={item.id} className="card flex flex-col">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-blue dark:text-brand-green">
                {item.category || 'Soin'}
              </span>
              <h2 className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
                {item.name}
              </h2>
              {item.description && (
                <p className="mt-2 flex-1 text-sm text-gray-600 dark:text-gray-400">
                  {item.description}
                </p>
              )}
              <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <span className="text-2xl font-bold text-brand-blue dark:text-brand-green">
                  {item.price}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-brand-light p-8 dark:bg-gray-800">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Besoin d'un devis personnalisé ?
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300">
              Prenez rendez-vous pour un diagnostic et recevez un devis adapté à vos besoins.
            </p>
            <a href="/contact" className="btn-primary mt-6">
              Demander un devis
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

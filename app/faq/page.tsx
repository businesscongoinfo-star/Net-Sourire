import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';
import FaqAccordion from '@/components/faq/FaqAccordion';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Foire aux questions du cabinet dentaire Net Sourire : prise de rendez-vous, urgences, tarifs, convention et autres réponses à vos questions.',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const { data } = await supabaseServer
    .from('faq')
    .select('*')
    .order('id', { ascending: true });

  const faqs = data ?? [];

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Questions fréquentes</h1>
          <p className="text-lg">
            Retrouvez les réponses aux questions que nos patients nous posent le plus souvent.
          </p>
        </div>

        {faqs.length > 0 ? (
          <FaqAccordion items={faqs} />
        ) : (
          <div className="mt-12 card text-center text-gray-500">
            Aucune question pour le moment.
          </div>
        )}

        <div className="mt-12 rounded-2xl bg-brand-light p-8 text-center dark:bg-gray-800">
          <p className="text-gray-600 dark:text-gray-300">
            Une autre question ? Notre équipe se tient à votre disposition.
          </p>
          <a href="/contact" className="btn-primary mt-4">
            Nous contacter
          </a>
        </div>
      </div>
    </div>
  );
}

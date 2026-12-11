import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';

export const metadata: Metadata = {
  title: 'Témoignages',
  description:
    "Témoignages de patients du cabinet dentaire Net Sourire : lisez les retours de ceux qui nous ont fait confiance à Pointe-Noire.",
  alternates: { canonical: '/temoignages' },
};

export default async function TemoignagesPage() {
  const { data } = await supabaseServer
    .from('testimonials')
    .select('*')
    .eq('approved', true)
    .order('id', { ascending: true });

  const testimonials = data ?? [];

  const average =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, t) => sum + (t.rating ?? 0), 0) / testimonials.length
        ).toFixed(1)
      : '0';

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Témoignages patients</h1>
          <p className="text-lg">
            La satisfaction de nos patients est notre meilleure fierté.
            {testimonials.length > 0 && (
              <>
                {' '}Note moyenne : <strong className="text-brand-blue dark:text-brand-green">{average} / 5</strong>.
              </>
            )}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t: {
            id: number;
            author: string;
            content: string;
            rating: number;
          }) => (
            <figure key={t.id} className="card flex flex-col">
              <div className="flex gap-1 text-amber-400" aria-label={`${t.rating} sur 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < t.rating ? '' : 'opacity-30'}>★</span>
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm italic leading-relaxed text-gray-600 dark:text-gray-300">
                « {t.content} »
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                — {t.author}
              </figcaption>
            </figure>
          ))}
        </div>

        {testimonials.length === 0 && (
          <div className="mt-12 card text-center text-gray-500">
            Aucun témoignage publié pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}

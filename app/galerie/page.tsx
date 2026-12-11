import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';
import GalleryCursor from '@/components/gallery/GalleryCursor';

export const metadata: Metadata = {
  title: 'Galerie',
  description:
    'Galerie avant/après du cabinet dentaire Net Sourire : découvrez des transformations de sourire réelles réalisées par notre équipe.',
  alternates: { canonical: '/galerie' },
};

export default async function GaleriePage() {
  const { data } = await supabaseServer
    .from('gallery')
    .select('*')
    .eq('consent', true)
    .order('id', { ascending: true });

  const gallery = data ?? [];

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Galerie avant / après</h1>
          <p className="text-lg">
            Des exemples concrets de transformations réalisées au cabinet. Glissez le curseur
            pour comparer avant et après.
          </p>
        </div>

        {gallery.length > 0 ? (
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {gallery.map((item: {
              id: number;
              title: string;
              before_image?: string | null;
              after_image?: string | null;
            }) => (
              <div key={item.id} className="card">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {item.title}
                </h2>
                <div className="mt-4">
                  <GalleryCursor
                    before={item.before_image}
                    after={item.after_image}
                    alt={item.title}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-12 card text-center text-gray-500">
            Aucune galerie disponible pour le moment.
          </div>
        )}

        <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
          Les photos sont publiées avec l'accord explicite des patients concernés.
        </p>
      </div>
    </div>
  );
}

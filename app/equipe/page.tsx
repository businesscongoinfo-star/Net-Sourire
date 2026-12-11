import type { Metadata } from 'next';
import { supabaseServer } from '@/lib/supabase-server';

export const metadata: Metadata = {
  title: 'Équipe',
  description:
    "Rencontrez l'équipe du cabinet dentaire Net Sourire : chirurgiens-dentistes et spécialistes à votre service à Pointe-Noire.",
  alternates: { canonical: '/equipe' },
};

export default async function EquipePage() {
  const { data } = await supabaseServer
    .from('dentists')
    .select('*')
    .order('id', { ascending: true });

  const dentists = data ?? [];

  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Notre équipe</h1>
          <p className="text-lg">
            Des professionnels qualifiés, passionnés par votre bien-être bucco-dentaire,
            à votre écoute pour vous accompagner dans tous vos projets.
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {dentists.map((dentist: {
            id: number;
            name: string;
            specialty: string;
            bio: string;
            avatar_url?: string | null;
          }) => (
            <div key={dentist.id} className="card flex flex-col items-center text-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-brand-blue/10 text-4xl">
                {dentist.avatar_url ? (
                  <img src={dentist.avatar_url} alt={dentist.name} className="h-full w-full object-cover" />
                ) : (
                  '🦷'
                )}
              </div>
              <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                {dentist.name}
              </h2>
              <p className="text-sm font-medium text-brand-blue dark:text-brand-green">
                {dentist.specialty}
              </p>
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{dentist.bio}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-brand-light p-8 dark:bg-gray-800">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Un environnement serein et professionnel
            </h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300">
              Notre équipe s'engage à vous offrir un suivi personnalisé, dans le respect
              des normes d'hygiène les plus strictes, pour des soins sûrs et efficaces.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

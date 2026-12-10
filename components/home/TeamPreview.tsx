import Link from 'next/link';

type Dentist = {
  id: number;
  name: string;
  specialty: string;
  bio: string;
  avatar_url?: string | null;
};

export default function TeamPreview({ dentists }: { dentists: Dentist[] }) {
  return (
    <section id="equipe" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-blue dark:text-brand-green">
            Nos spécialistes
          </span>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Une équipe à votreécoute
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-gray-600 dark:text-gray-300">
            Des chirurgiens-dentistes compétents et dévoués à votre confort.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dentists.map((dentist) => (
            <div key={dentist.id} className="card group">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-brand-blue/10 text-3xl">
                {dentist.avatar_url ? (
                  <img src={dentist.avatar_url} alt={dentist.name} className="h-full w-full object-cover" />
                ) : (
                  '🦷'
                )}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                {dentist.name}
              </h3>
              <p className="text-sm font-medium text-brand-blue dark:text-brand-green">
                {dentist.specialty}
              </p>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{dentist.bio}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/equipe" className="btn-outline">
            Connaître toute l'équipe
          </Link>
        </div>
      </div>
    </section>
  );
}

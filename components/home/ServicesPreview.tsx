import Link from 'next/link';

type Service = {
  id: number;
  name: string;
  description: string;
  icon?: string | null;
};

export default function ServicesPreview({ services }: { services: Service[] }) {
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

  return (
    <section id="services" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-blue dark:text-brand-green">
            Nos soins
          </span>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Des services dentaires complets
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-gray-600 dark:text-gray-300">
            Une prise en charge de A à Z, du simple contrôle aux soins les plus complexes.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.id} className="card group">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/10 text-2xl">
                {icons[service.name] || '🦷'}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                {service.name}
              </h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/services" className="btn-secondary">
            Voir tous les services
          </Link>
        </div>
      </div>
    </section>
  );
}

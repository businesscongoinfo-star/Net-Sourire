import Link from 'next/link';

type Testimonial = {
  id: number;
  author: string;
  content: string;
  rating: number;
};

export default function TestimonialsPreview({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section id="temoignages" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-blue dark:text-brand-green">
            Patients
          </span>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Ils nous font confiance
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.id} className="card flex flex-col">
              <div className="flex gap-1 text-amber-400" aria-label={`${t.rating} sur 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>★</span>
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm italic text-gray-600 dark:text-gray-300">
                « {t.content} »
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                — {t.author}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/temoignages" className="btn-outline">
            Tous les témoignages
          </Link>
        </div>
      </div>
    </section>
  );
}

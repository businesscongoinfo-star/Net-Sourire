import Link from 'next/link';

type GalleryItem = {
  id: number;
  title: string;
  before_image?: string | null;
  after_image?: string | null;
  image_url?: string | null;
};

export default function GalleryPreview({ gallery }: { gallery: GalleryItem[] }) {
  const images = gallery.map((g) => g.before_image || g.after_image || g.image_url).filter(Boolean);

  return (
    <section id="galerie" className="py-20 sm:py-24 bg-brand-light dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-brand-blue dark:text-brand-green">
            Résultats
          </span>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Galerie avant / après
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-gray-600 dark:text-gray-300">
            Des résultats concrets, du sourire en transformation.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {images.slice(0, 8).map((img, i) => (
            <div
              key={i}
              className="group relative aspect-square overflow-hidden rounded-2xl ring-1 ring-gray-200 dark:ring-gray-700"
            >
              <img
                src={img!}
                alt={`Résultat Net Sourire ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/galerie" className="btn-secondary">
            Voir la galerie complète
          </Link>
        </div>
      </div>
    </section>
  );
}

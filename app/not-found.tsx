import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-bold text-brand-blue dark:text-brand-green">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
        Page introuvable
      </h1>
      <p className="mt-2 max-w-md text-gray-600 dark:text-gray-400">
        La page que vous recherchez n'existe pas ou a été déplacée.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Retour à l'accueil
      </Link>
    </div>
  );
}

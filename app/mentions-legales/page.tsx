import type { Metadata } from 'next';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: `Mentions légales du cabinet dentaire ${siteConfig.name} à Pointe-Noire, République du Congo.`,
  alternates: { canonical: '/mentions-legales' },
  robots: { index: true, follow: true },
};

export default function MentionsLegalesPage() {
  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Mentions légales</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Date de mise à jour : {new Date().getFullYear()}
          </p>

          <h2>1. Éditeur du site</h2>
          <p>
            Le site <strong>{siteConfig.name}</strong> est édité par le cabinet dentaire
            {siteConfig.name}, sis à {siteConfig.address}.
          </p>

          <h2>2. Contact</h2>
          <p>
            Téléphone : {siteConfig.phone}<br />
            Email : {siteConfig.email}
          </p>

          <h2>3. Propriété intellectuelle</h2>
          <p>
            Le contenu du site (textes, images, logos, marques) est la propriété exclusive de
            {siteConfig.name}. Toute reproduction ou utilisation non autorisée est interdite sans
            l'accord préalable et écrit de l'éditeur.
          </p>

          <h2>4. Cookies</h2>
          <p>
            Ce site utilise des cookies pour améliorer votre navigation et analyser le trafic.
            Vous pouvez à tout moment accepter ou refuser leur dépôt via le bandeau de consentement.
          </p>

          <h2>5. Responsabilité</h2>
          <p>
            Le cabinet {siteConfig.name} ne garantit pas l'exactitude et l'exhaustivité des
            informations diffusées sur le site. Les informations fournies ne constituent pas une
            consultation médicale ; seul un professionnel de santé peut établir un diagnostic.
          </p>

          <h2>6. Protection des données</h2>
          <p>
            Les données collectées via le formulaire de contact sont destinées à la gestion de vos
            demandes. Vous disposez d'un droit d'accès, de modification et de suppression de vos
            données, que vous pouvez exercer en nous contactant.
          </p>
        </div>
      </div>
    </div>
  );
}

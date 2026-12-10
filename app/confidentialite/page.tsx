import type { Metadata } from 'next';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description:
    `Politique de confidentialité du cabinet dentaire ${siteConfig.name} : gestion des données de santé, cookies, droits des patients.`,
  alternates: { canonical: '/confidentialite' },
  robots: { index: true, follow: true },
};

export default function ConfidentialitePage() {
  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="prose-brand">
          <h1>Politique de confidentialité</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Date de mise à jour : {new Date().getFullYear()}
          </p>

          <h2>1. Collecte des données</h2>
          <p>
            Le cabinet {siteConfig.name} collecte uniquement les données nécessaires à la
            gestion de votre parcours de soin : identité, coordonnées, historique des
            rendez-vous, ordonnances et factures. Les données de santé sont traitées avec
            confidentialité, dans le respect du secret médical.
          </p>

          <h2>2. Usage des données</h2>
          <p>
            Les données collectées sont utilisées pour :
          </p>
          <ul className="list-inside list-disc text-gray-600 dark:text-gray-300">
            <li>Gérer la prise et le suivi de vos rendez-vous.</li>
            <li>Établir vos ordonnances et factures.</li>
            <li>Vous contacter si nécessaire.</li>
            <li>Améliorer le service et analyser l'usage du site (données anonymisées).</li>
          </ul>

          <h2>3. Cookies</h2>
          <p>
            Ce site utilise des cookies pour améliorer votre navigation et analyser le trafic.
            Aucun cookie de suivi publicitaire n'est déposé sans votre consentement. Vous
            pouvez à tout moment accepter ou refuser leur dépôt via le bandeau de consentement.
          </p>

          <h2>4. Partage des données</h2>
          <p>
            Vos données ne sont ni cédées ni vendues à des tiers. Elles sont hébergées sur des
            serveurs sécurisés et accessibles uniquement aux membres du cabinet habilités.
          </p>

          <h2>5. Conservation des données</h2>
          <p>
            Les données sont conservées pendant la durée strictement nécessaire à la finalité
            de la collecte, puis archivées ou supprimées conformément aux obligations légales.
          </p>

          <h2>6. Vos droits</h2>
          <p>
            Conformément à la réglementation applicable, vous disposez d'un droit d'accès, de
            rectification, d'effacement et de portabilité de vos données. Vous pouvez également
            formuler des directives concernant le stockage, la consultation et la transmission
            de vos données de santé.
          </p>

          <h2>7. Exercice de vos droits</h2>
          <p>
            Pour exercer vos droits ou poser une question sur le traitement de vos données,
            contactez-nous à l'adresse suivante : {siteConfig.email}.
          </p>

          <h2>8. Sécurité</h2>
          <p>
            Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour
            protéger vos données contre tout accès, modification ou utilisation non autorisé.
          </p>
        </div>
      </div>
    </div>
  );
}

import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export default function CtaSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-blue px-6 py-14 text-center shadow-xl sm:px-12">
          <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-green/20 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
            Prenez rendez-vous dès aujourd'hui
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-blue-100">
            Un sourire sain commence par un premier pas. Réservez votre consultation en quelques clics.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/contact" className="btn-secondary">
              Prendre rendez-vous
            </Link>
            <a href={siteConfig.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline border-white text-white hover:bg-white/10">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { supabaseServer } from '@/lib/supabase-server';
import Hero from '@/components/home/Hero';
import ServicesPreview from '@/components/home/ServicesPreview';
import Stats from '@/components/home/Stats';
import TeamPreview from '@/components/home/TeamPreview';
import GalleryPreview from '@/components/home/GalleryPreview';
import TestimonialsPreview from '@/components/home/TestimonialsPreview';
import CtaSection from '@/components/home/CtaSection';

export const revalidate = 60;

export default async function HomePage() {
  // Récupération des données depuis Supabase (SSR pour SEO)
  const [{ data: services }, { data: dentists }, { data: gallery }, { data: testimonials }] =
    await Promise.all([
      supabaseServer.from('services').select('*').order('id', { ascending: true }).limit(6),
      supabaseServer.from('dentists').select('*').order('id', { ascending: true }).limit(3),
      supabaseServer
        .from('gallery')
        .select('*')
        .eq('consent', true)
        .order('id', { ascending: true })
        .limit(6),
      supabaseServer
        .from('testimonials')
        .select('*')
        .eq('approved', true)
        .order('id', { ascending: true })
        .limit(3),
    ]);

  const servicesData = services ?? [];
  const dentistsData = dentists ?? [];
  const galleryData = gallery ?? [];
  const testimonialsData = testimonials ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: siteConfig.name,
    description: siteConfig.description,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Pointe-Noire',
      addressCountry: 'CG',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -4.7832,
      longitude: 11.8658,
    },
    openingHours: 'Mo-Sa 08:00-18:00',
    sameAs: [siteConfig.whatsapp],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <ServicesPreview services={servicesData} />
      <Stats />
      <TeamPreview dentists={dentistsData} />
      <GalleryPreview gallery={galleryData} />
      <TestimonialsPreview testimonials={testimonialsData} />
      <CtaSection />
    </>
  );
}

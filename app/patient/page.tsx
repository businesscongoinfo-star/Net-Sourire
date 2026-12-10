import type { Metadata } from 'next';
import PatientLogin from '@/components/auth/PatientLogin';

export const metadata: Metadata = {
  title: 'Espace patient',
  description: 'Connectez-vous à votre espace patient du cabinet Net Sourire pour gérer vos rendez-vous.',
  robots: { index: false, follow: false },
};

export default function PatientLoginPage() {
  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PatientLogin />
      </div>
    </div>
  );
}

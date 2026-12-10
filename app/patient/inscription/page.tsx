import type { Metadata } from 'next';
import PatientRegister from '@/components/auth/PatientRegister';

export const metadata: Metadata = {
  title: 'Inscription patient',
  description: "Inscrivez-vous à l'espace patient du cabinet Net Sourire.",
  robots: { index: false, follow: false },
};

export default function PatientRegisterPage() {
  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PatientRegister />
      </div>
    </div>
  );
}

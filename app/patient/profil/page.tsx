import type { Metadata } from 'next';
import PatientDashboard from '@/components/patient/PatientDashboard';

export const metadata: Metadata = {
  title: 'Mon profil',
  description: 'Mon espace patient — rendez-vous et profil Net Sourire.',
  robots: { index: false, follow: false },
};

export default function PatientProfilPage() {
  return <PatientDashboard />;
}

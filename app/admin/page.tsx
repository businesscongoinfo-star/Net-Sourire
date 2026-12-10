import type { Metadata } from 'next';
import AdminLogin from '@/components/admin/AdminLogin';

export const metadata: Metadata = {
  title: 'Administration',
  description: 'Espace gestion du cabinet Net Sourire.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdminLogin />
      </div>
    </div>
  );
}

import { ProAuthProvider } from '@/components/pro/ProAuthProvider';
import { ProClientLayout } from '@/components/pro/ProClientLayout';
import type { ReactNode } from 'react';

// Ces pages dépendent du client Supabase côté client : jamais pré-rendues.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Net Sourire Pro — Gestion de cabinet',
  description:
    'Application de gestion de cabinet dentaire Net Sourire Pro pour lAfrique centrale.',
};

export default function ProLayout({ children }: { children: ReactNode }) {
  return (
    <ProAuthProvider>
      <ProClientLayout>{children}</ProClientLayout>
    </ProAuthProvider>
  );
}

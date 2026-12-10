'use client';

import { redirect } from 'next/navigation';
import { useProAuth } from './ProAuthProvider';
import { ProShell } from './ProShell';
import type { ReactNode } from 'react';

export function ProClientLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useProAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <div className="text-center">
          <div className="mb-4 inline-block h-10 w-10 animate-pulse rounded-full bg-slate-300" />
          <p className="text-sm">Chargement de Net Sourire Pro…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    redirect('/pro/login');
  }

  return <ProShell>{children}</ProShell>;
}

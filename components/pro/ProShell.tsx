'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProAuth } from './ProAuthProvider';
import { hasPermission, type CabinetRole } from '@/lib/pro/types';

type PermissionKey =
  | 'canAccessClinical'
  | 'canManageTeam'
  | 'canManageBilling'
  | 'canManageStock'
  | 'canManageAppointments'
  | 'canManageAppointmentsAll'
  | 'canViewAudit'
  | 'canManageCabinet';

interface NavItem {
  href: string;
  label: string;
  icon: string;
  perm?: PermissionKey;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/pro', label: 'Tableau de bord', icon: '⊞' },
  { href: '/pro/rdv', label: 'Rendez-vous', icon: '📅', perm: 'canManageAppointments' },
  { href: '/pro/patients', label: 'Patients', icon: '📋', perm: 'canAccessClinical' },
  { href: '/pro/equipe', label: 'Équipe', icon: '👥', perm: 'canManageTeam' },
  { href: '/pro/consentements', label: 'Consentements', icon: '📜' },
  { href: '/pro/cabinet', label: 'Cabinet', icon: '🏢', perm: 'canManageCabinet' },
  { href: '/pro/factures', label: 'Facturation', icon: '💳', perm: 'canManageBilling' },
  { href: '/pro/notifications', label: 'Notifications', icon: '🔔' },
];

export function ProShell({ children }: { children: React.ReactNode }) {
  const { role, cabinetId, user } = useProAuth();
  const pathname = usePathname();

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (!item.perm) return true;
    return hasPermission(role, item.perm);
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-60 flex-shrink-0 bg-white border-r border-slate-200 md:block">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
            NS
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Net Sourire Pro</p>
            <p className="text-xs text-slate-500">Cabinet dentaire</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {visibleNav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600">
              {(user?.email || '?')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-900">
                {user?.email || 'Utilisateur'}
              </p>
              <p className="text-xs text-slate-500">
                {role ? role.toUpperCase() : '—'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <span className="font-semibold text-slate-900">Net Sourire Pro</span>
          <span className="text-xs text-slate-500">{role?.toUpperCase()}</span>
        </div>

        {/* Mobile nav */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-2 md:hidden">
          {visibleNav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.icon} {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

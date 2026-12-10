'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Stat {
  label: string;
  value: number | string;
  href: string;
}

export default function ProDashboardPage() {
  const { user, cabinetId, role } = useProAuth();
  const [stats, setStats] = useState<Stat[]>([]);
  const [rdvToday, setRdvToday] = useState<
    { id: string; start_time: string; patient_name: string; type: string }[]
  >([]);

  useEffect(() => {
    if (!cabinetId) return;

    (async () => {
      const today = new Date().toISOString().slice(0, 10);

      // RDV du jour
      const { data: todayRdv } = await supabasePro
        .from('appointments')
        .select('id, start_time, type, patient_id')
        .eq('cabinet_id', cabinetId)
        .gte('start_time', `${today}T00:00:00`)
        .lte('start_time', `${today}T23:59:59`)
        .order('start_time', { ascending: true });

      // Noms patients
      const patientIds = [
        ...new Set(
          (todayRdv || []).map((r) => r.patient_id).filter(Boolean) as string[],
        ),
      ];
      let names: Record<string, string> = {};
      if (patientIds.length) {
        const { data: profiles } = await supabasePro
          .from('patient_profiles')
          .select('user_id, name')
          .in('user_id', patientIds);
        names = Object.fromEntries(
          (profiles || []).map((p) => [p.user_id, p.name]),
        );
      }

      setRdvToday(
        (todayRdv || []).map((r) => ({
          id: r.id,
          start_time: r.start_time || '',
          patient_name: names[r.patient_id] || 'Patient',
          type: r.type || 'scheduled',
        })),
      );

      // Stats globales
      const { count: patients } = await supabasePro
        .from('patient_profiles')
        .select('*', { count: 'exact', head: true })
        .eq('cabinet_id', cabinetId);

      const { count: employees } = await supabasePro
        .from('employees')
        .select('*', { count: 'exact', head: true })
        .eq('cabinet_id', cabinetId);

      const { count: rdvTotal } = await supabasePro
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('cabinet_id', cabinetId);

      const { count: notifications } = await supabasePro
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('cabinet_id', cabinetId)
        .eq('user_id', user?.id || '');

      setStats([
        { label: 'Rendez-vous du jour', value: todayRdv?.length || 0, href: '/pro/rdv' },
        { label: 'Patients', value: patients || 0, href: '/pro/patients' },
        { label: 'Membres', value: employees || 0, href: '/pro/equipe' },
        { label: 'Notifications', value: notifications || 0, href: '/pro/notifications' },
      ]);
    })();
  }, [cabinetId, user?.id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Bienvenue, {user?.email}. Rôle : {role?.toUpperCase()}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">{s.label}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{s.value}</p>
          </Link>
        ))}
      </div>

      {/* RDV du jour */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Rendez-vous du jour
          </h2>
          <Link
            href="/pro/rdv"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Voir tout →
          </Link>
        </div>
        {rdvToday.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Aucun rendez-vous prévu aujourd&apos;hui.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rdvToday.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {r.patient_name}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">{r.type}</p>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {r.start_time.slice(11, 16)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

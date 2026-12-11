'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';

type Appointment = {
  id: number;
  patient_name: string;
  patient_email: string;
  date: string;
  time: string;
  service: string;
  status: string;
  note?: string | null;
};

type Stats = {
  appointments: number;
  patients: number;
  messages: number;
};

const statusOptions = ['en attente', 'confirmé', 'annulé', 'complété'];
const statusColors: Record<string, string> = {
  confirmé: 'bg-brand-green/10 text-brand-green',
  'en attente': 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
  annulé: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
  complété: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({ appointments: 0, patients: 0, messages: 0 });
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const loadData = async () => {
    const [apptRes, patientsRes, msgRes] = await Promise.all([
      supabase.from('appointments').select('*').order('date', { ascending: false }).limit(50),
      supabase.from('patient_profiles').select('id'),
      supabase.from('contact_messages').select('id'),
    ]);

    setAppointments((apptRes.data ?? []) as Appointment[]);
    setStats({
      appointments: apptRes.data?.length ?? 0,
      patients: patientsRes.count ?? 0,
      messages: msgRes.count ?? 0,
    });
  };

  useEffect(() => {
    let active = true;

    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/admin');
        return;
      }
      if (!active) return;
      await loadData();
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const updateStatus = async (id: number, status: string) => {
    await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    await loadData();
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Espace gestion</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Pilotage du cabinet Net Sourire
            </p>
          </div>
          <button onClick={handleLogout} className="btn-outline">
            Déconnexion
          </button>
        </div>

        {/* Statistiques */}
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <StatCard label="Rendez-vous" value={stats.appointments} icon="📅" />
          <StatCard label="Patients" value={stats.patients} icon="👥" />
          <StatCard label="Messages" value={stats.messages} icon="✉️" />
        </div>

        {/* Rendez-vous */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Rendez-vous</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500">
                  <th className="py-3 pr-4 font-semibold">Patient</th>
                  <th className="py-3 pr-4 font-semibold">Date / Heure</th>
                  <th className="py-3 pr-4 font-semibold">Service</th>
                  <th className="py-3 pr-4 font-semibold">Statut</th>
                  <th className="py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-500">
                      Aucun rendez-vous.
                    </td>
                  </tr>
                ) : (
                  appointments.map((appt) => (
                    <tr
                      key={appt.id}
                      className="border-b border-gray-100 dark:border-gray-800"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {appt.patient_name}
                        </div>
                        <div className="text-xs text-gray-500">{appt.patient_email}</div>
                      </td>
                      <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">
                        {appt.date}<br />{appt.time}
                      </td>
                      <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">{appt.service}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusColors[appt.status] || 'bg-gray-100'}`}>
                          {appt.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={appt.status}
                          onChange={(e) => updateStatus(appt.id, e.target.value)}
                          className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-600 dark:bg-gray-800"
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Messages contacts */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages contacts</h2>
          <MessagesAdmin />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/10 text-2xl">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
      </div>
    </div>
  );
}

function MessagesAdmin() {
  const [messages, setMessages] = useState<{ id: number; name: string; email: string; subject: string; message: string; status: string }[]>([]);

  useEffect(() => {
    supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setMessages(data ?? []));
  }, []);

  const markRead = async (id: number) => {
    await supabase.from('contact_messages').update({ status: 'lu' }).eq('id', id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'lu' } : m)));
  };

  if (messages.length === 0) {
    return <div className="mt-4 card text-center text-gray-500">Aucun message.</div>;
  }

  return (
    <div className="mt-4 space-y-3">
      {messages.map((m) => (
        <div key={m.id} className="card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {m.name} <span className="text-sm font-normal text-gray-500">— {m.subject}</span>
              </p>
              <p className="text-xs text-gray-500">{m.email}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${m.status === 'lu' ? 'bg-blue-100 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
              {m.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{m.message}</p>
          {m.status === 'nouveau' && (
            <button onClick={() => markRead(m.id)} className="mt-2 text-sm font-medium text-brand-blue dark:text-brand-green hover:underline">
              Marquer comme lu
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

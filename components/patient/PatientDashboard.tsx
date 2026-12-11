'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';

type Appointment = {
  id: number;
  patient_name: string;
  date: string;
  time: string;
  service: string;
  status: string;
  note?: string | null;
};

type Profile = {
  full_name: string;
  phone: string;
  email: string;
};

export default function PatientDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push('/patient');
        return;
      }

      const { data: profileData } = await supabase
        .from('patient_profiles')
        .select('full_name, phone, email')
        .eq('user_id', session.user.id)
        .maybeSingle();

      const { data: apptData } = await supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: false })
        .limit(10);

      if (!active) return;

      const userEmail = session.user.email || '';
      setProfile({
        full_name: profileData?.full_name || session.user.user_metadata?.full_name || 'Patient',
        phone: profileData?.phone || session.user.user_metadata?.phone || '',
        email: userEmail,
      });
      setAppointments((apptData ?? []) as Appointment[]);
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

  const statusColors: Record<string, string> = {
    confirmé: 'bg-brand-green/10 text-brand-green',
    'en attente': 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    annulé: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    complété: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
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
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* En-tête profil */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Bonjour, {profile?.full_name?.split(' ')[0] || 'Patient'}
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {profile?.email}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowForm((v) => !v)} className="btn-primary">
              {showForm ? 'Annuler' : '+ Nouveau rendez-vous'}
            </button>
            <button onClick={handleLogout} className="btn-outline">
              Déconnexion
            </button>
          </div>
        </div>

        {/* Formulaire de rendez-vous */}
        {showForm && (
          <div className="mt-8 card">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Demander un rendez-vous
            </h2>
            <AppointmentForm
              patientName={profile?.full_name || ''}
              patientEmail={profile?.email || ''}
              patientPhone={profile?.phone || ''}
              onSuccess={() => setShowForm(false)}
            />
          </div>
        )}

        {/* Mes rendez-vous */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Mes rendez-vous</h2>
          <div className="mt-4 space-y-3">
            {appointments.length === 0 ? (
              <div className="card text-center text-gray-500">
                Aucun rendez-vous prévu.
                <br />
                <Link href="#" onClick={(e) => { e.preventDefault(); setShowForm(true); }} className="text-brand-blue dark:text-brand-green underline">
                  Prendre un rendez-vous
                </Link>
              </div>
            ) : (
              appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="card flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {appt.service}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      📅 {appt.date} · 🕐 {appt.time}
                    </p>
                    {appt.note && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">📝 {appt.note}</p>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[appt.status] || 'bg-gray-100 text-gray-600'}`}
                  >
                    {appt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AppointmentForm({
  patientName,
  patientEmail,
  patientPhone,
  onSuccess,
}: {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: '',
    time: '',
    service: '',
    note: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: insertError } = await supabase.from('appointments').insert({
      patient_name: patientName,
      patient_email: patientEmail,
      patient_phone: patientPhone,
      date: form.date,
      time: form.time,
      service: form.service,
      note: form.note,
      status: 'en attente',
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSuccess(true);
    setForm({ date: '', time: '', service: '', note: '' });
    setTimeout(onSuccess, 1500);
  };

  if (success) {
    return (
      <p className="font-semibold text-brand-green" role="status">
        ✅ Demande de rendez-vous envoyée. Nous vous confirmerons rapidement.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Date *
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          value={form.date}
          onChange={handleChange}
          className="input-field mt-1"
        />
      </div>
      <div>
        <label htmlFor="time" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Heure *
        </label>
        <input
          id="time"
          name="time"
          type="time"
          required
          value={form.time}
          onChange={handleChange}
          className="input-field mt-1"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="service" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Service *
        </label>
        <input
          id="service"
          name="service"
          type="text"
          required
          value={form.service}
          onChange={handleChange}
          className="input-field mt-1"
          placeholder="Ex : Détartrage, Consultation..."
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="note" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Note (optionnelle)
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          value={form.note}
          onChange={handleChange}
          className="input-field mt-1"
          placeholder="Détails de votre demande..."
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Envoi...' : 'Demander le rendez-vous'}
        </button>
      </div>
    </form>
  );
}

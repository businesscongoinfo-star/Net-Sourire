'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Profile {
  id: string;
  user_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  gender: string | null;
  address: string | null;
  blood_group: string | null;
  allergies: string | null;
  notes: string | null;
}

interface Medical {
  id: string;
  allergies: string[];
  medications: string[];
  conditions: string[];
  pregnancy: boolean;
  anticoagulants: boolean;
  medical_history: string | null;
  notes_visible: string | null;
  notes_internal: string | null;
}

export default function ProPatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { cabinetId } = useProAuth();
  const userId = params.userId as string;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [medical, setMedical] = useState<Medical | null>(null);
  const [rdvs, setRdvs] = useState<
    { id: string; start_time: string; type: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cabinetId || !userId) return;
    (async () => {
      const { data: prof } = await supabasePro
        .from('patient_profiles')
        .select('*')
        .eq('user_id', userId)
        .eq('cabinet_id', cabinetId)
        .maybeSingle();
      setProfile(prof as Profile | null);

      const { data: med } = await supabasePro
        .from('patient_medical')
        .select('*')
        .eq('patient_id', userId)
        .eq('cabinet_id', cabinetId)
        .maybeSingle();
      setMedical(med as Medical | null);

      const { data: rdv } = await supabasePro
        .from('appointments')
        .select('id, start_time, type')
        .eq('patient_id', userId)
        .eq('cabinet_id', cabinetId)
        .order('start_time', { ascending: false })
        .limit(10);
      setRdvs((rdv || []) as { id: string; start_time: string; type: string }[]);

      setLoading(false);
    })();
  }, [cabinetId, userId]);

  if (loading) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        Chargement…
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => router.push('/pro/patients')}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          ← Retour aux patients
        </button>
        <p className="text-sm text-slate-500">Patient introuvable.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/pro/patients')}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          ← Patients
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{profile.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {profile.email || '—'} · {profile.phone || '—'}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Fiche administrative */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">
            Fiche administrative
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Date de naissance</dt>
              <dd className="text-slate-900">{profile.birth_date || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Sexe</dt>
              <dd className="text-slate-900">{profile.gender || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Groupe sanguin</dt>
              <dd className="text-slate-900">{profile.blood_group || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Adresse</dt>
              <dd className="text-slate-900">{profile.address || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Allergies</dt>
              <dd className="text-slate-900">{profile.allergies || '—'}</dd>
            </div>
          </dl>
        </div>

        {/* Dossier médical */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">
            Dossier médical
          </h2>
          {medical ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Allergies</dt>
                <dd className="text-slate-900">
                  {medical.allergies?.join(', ') || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Médicaments</dt>
                <dd className="text-slate-900">
                  {medical.medications?.join(', ') || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Antécédents</dt>
                <dd className="text-slate-900">
                  {medical.conditions?.join(', ') || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Grossesse</dt>
                <dd className="text-slate-900">
                  {medical.pregnancy ? 'Oui' : 'Non'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Anticoagulants</dt>
                <dd className="text-slate-900">
                  {medical.anticoagulants ? 'Oui' : 'Non'}
                </dd>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <dt className="text-slate-500">Histoire médicale</dt>
                <dd className="mt-1 whitespace-pre-wrap text-slate-900">
                  {medical.medical_history || '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-slate-500">
              Dossier médical non renseigné.
            </p>
          )}
        </div>
      </div>

      {/* RDV */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">
          Rendez-vous récents
        </h2>
        {rdvs.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun rendez-vous.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rdvs.map((r) => (
              <li key={r.id} className="flex justify-between py-2 text-sm">
                <span className="font-medium text-slate-900">
                  {(r.start_time || '').slice(0, 16).replace('T', ' ')}
                </span>
                <span className="capitalize text-slate-500">{r.type}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

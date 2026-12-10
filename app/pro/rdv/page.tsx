'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';
import { ProModal } from '@/components/pro/ProModal';

interface Rdv {
  id: string;
  patient_id: string | null;
  dentist_id: string | null;
  start_time: string;
  end_time: string | null;
  type: string;
  is_urgency: boolean;
  source: string;
  status: string;
}

export default function ProRdvPage() {
  const { cabinetId, role, employeeId } = useProAuth();
  const [rdvs, setRdvs] = useState<Rdv[]>([]);
  const [patients, setPatients] = useState<
    { user_id: string; name: string }[]
  >([]);
  const [dentists, setDentists] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState<'all' | 'today'>('all');

  // Formulaire
  const [form, setForm] = useState({
    patient_id: '',
    dentist_id: '',
    date: new Date().toISOString().slice(0, 10),
    time: '09:00',
    type: 'scheduled',
    notes: '',
  });

  const load = async () => {
    if (!cabinetId) return;
    const { data } = await supabasePro
      .from('appointments')
      .select('id, patient_id, dentist_id, start_time, end_time, type, is_urgency, source, status')
      .eq('cabinet_id', cabinetId)
      .order('start_time', { ascending: false })
      .limit(50);
    setRdvs((data || []) as Rdv[]);

    const { data: pats } = await supabasePro
      .from('patient_profiles')
      .select('user_id, name')
      .eq('cabinet_id', cabinetId);
    setPatients((pats || []) as { user_id: string; name: string }[]);

    const { data: docs } = await supabasePro
      .from('employees')
      .select('id, full_name')
      .eq('cabinet_id', cabinetId)
      .eq('role', 'dentist');
    setDentists((docs || []) as { id: string; full_name: string }[]);
  };

  useEffect(() => {
    load();
  }, [cabinetId]);

  const handleCreate = async () => {
    if (!cabinetId) return;
    const start = new Date(`${form.date}T${form.time}:00`).toISOString();
    const end = new Date(`${form.date}T${form.time}:00`);
    end.setMinutes(end.getMinutes() + 30);

    const { error } = await supabasePro.from('appointments').insert({
      cabinet_id: cabinetId,
      patient_id: form.patient_id || null,
      dentist_id: form.dentist_id || null,
      start_time: start,
      end_time: end.toISOString(),
      type: form.type,
      source: 'staff',
      notes_internal: form.notes || null,
    });

    if (error) {
      alert(error.message);
      return;
    }
    setShowCreate(false);
    setForm({ ...form, patient_id: '', dentist_id: '', notes: '' });
    load();
  };

  const today = new Date().toISOString().slice(0, 10);
  const filtered =
    filter === 'today'
      ? rdvs.filter((r) => (r.start_time || '').slice(0, 10) === today)
      : rdvs;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rendez-vous</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gestion du planning du cabinet
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Nouveau rdv
        </button>
      </div>

      <div className="flex gap-2">
        {(['all', 'today'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {f === 'all' ? 'Tous' : 'Aujourd&apos;hui'}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Aucun rendez-vous.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Date</th>
                <th className="px-4 py-2 text-left font-medium">Patient</th>
                <th className="px-4 py-2 text-left font-medium">Type</th>
                <th className="px-4 py-2 text-left font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {(r.start_time || '').slice(0, 16).replace('T', ' ')}
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {r.patient_id || '—'}
                  </td>
                  <td className="px-4 py-2 capitalize text-slate-600">
                    {r.type}
                    {r.is_urgency && (
                      <span className="ml-2 text-xs text-red-600">urgent</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-slate-500">{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <ProModal
          title="Nouveau rendez-vous"
          onClose={() => setShowCreate(false)}
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Patient
              </label>
              <select
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">— Sans patient —</option>
                {patients.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Dentiste
              </label>
              <select
                value={form.dentist_id}
                onChange={(e) => setForm({ ...form, dentist_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">— Aucun —</option>
                {dentists.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Heure
                </label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="scheduled">Planifié</option>
                <option value="followup">Suivi</option>
                <option value="emergency">Urgence</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Notes internes
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                onClick={handleCreate}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Créer
              </button>
            </div>
          </div>
        </ProModal>
      )}
    </div>
  );
}

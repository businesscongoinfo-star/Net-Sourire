'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';
import { ProModal } from '@/components/pro/ProModal';

interface Employee {
  id: string;
  user_id: string | null;
  role: string;
  position: string | null;
  full_name: string;
  hire_date: string | null;
  status: string;
  salary: number | null;
}

export default function ProEquipePage() {
  const { cabinetId } = useProAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    user_id: '',
    role: 'dentist',
    position: '',
    full_name: '',
    hire_date: new Date().toISOString().slice(0, 10),
    salary: '',
  });

  const load = async () => {
    if (!cabinetId) return;
    const { data } = await supabasePro
      .from('employees')
      .select('id, user_id, role, position, full_name, hire_date, status, salary')
      .eq('cabinet_id', cabinetId)
      .order('full_name', { ascending: true });
    setEmployees((data || []) as Employee[]);
  };

  useEffect(() => {
    load();
  }, [cabinetId]);

  const handleAdd = async () => {
    if (!cabinetId || !form.full_name) return;
    const { error } = await supabasePro.from('employees').insert({
      cabinet_id: cabinetId,
      user_id: form.user_id || null,
      role: form.role,
      position: form.position || null,
      full_name: form.full_name,
      hire_date: form.hire_date,
      status: 'active',
      salary: form.salary ? Number(form.salary) : null,
    });
    if (error) {
      alert(error.message);
      return;
    }
    setShowAdd(false);
    setForm({ ...form, user_id: '', position: '', full_name: '', salary: '' });
    load();
  };

  const roleLabels: Record<string, string> = {
    owner: 'Propriétaire',
    director: 'Directeur',
    dentist: 'Dentiste',
    assistant: 'Assistant dentaire',
    secretary: 'Secrétaire',
    accountant: 'Comptable',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Équipe</h1>
          <p className="mt-1 text-sm text-slate-500">
            Membres du cabinet et horaires
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Ajouter
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {employees.map((e) => (
          <div
            key={e.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                {e.full_name[0]}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{e.full_name}</p>
                <p className="text-xs text-slate-500">
                  {roleLabels[e.role] || e.role}
                </p>
              </div>
            </div>
            <dl className="mt-3 space-y-1 text-sm">
              {e.position && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Poste</dt>
                  <dd className="text-slate-900">{e.position}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-500">Embauche</dt>
                <dd className="text-slate-900">{e.hire_date || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Salaire</dt>
                <dd className="text-slate-900">
                  {e.salary ? `${e.salary} XAF` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Statut</dt>
                <dd className="capitalize text-slate-900">{e.status}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      {showAdd && (
        <ProModal title="Ajouter un membre" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nom complet
              </label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Rôle
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="dentist">Dentiste</option>
                  <option value="assistant">Assistant</option>
                  <option value="secretary">Secrétaire</option>
                  <option value="accountant">Comptable</option>
                  <option value="director">Directeur</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Poste
                </label>
                <input
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Date d&apos;embauche
                </label>
                <input
                  type="date"
                  value={form.hire_date}
                  onChange={(e) => setForm({ ...form, hire_date: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Salaire (XAF)
                </label>
                <input
                  type="number"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAdd(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Ajouter
              </button>
            </div>
          </div>
        </ProModal>
      )}
    </div>
  );
}

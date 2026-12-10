'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Patient {
  id: string;
  user_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  gender: string | null;
  cabinet_id: string | null;
}

export default function ProPatientsPage() {
  const { cabinetId } = useProAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');

  const load = async () => {
    if (!cabinetId) return;
    const { data } = await supabasePro
      .from('patient_profiles')
      .select('id, user_id, name, phone, email, birth_date, gender, cabinet_id')
      .eq('cabinet_id', cabinetId)
      .order('name', { ascending: true })
      .limit(100);
    setPatients((data || []) as Patient[]);
  };

  useEffect(() => {
    load();
  }, [cabinetId]);

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.phone || '').includes(q) ||
      (p.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
        <p className="mt-1 text-sm text-slate-500">
          Fiches patients du cabinet
        </p>
      </div>

      <div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, téléphone, email…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Aucun patient trouvé.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Nom</th>
                <th className="px-4 py-2 text-left font-medium">Téléphone</th>
                <th className="px-4 py-2 text-left font-medium">Email</th>
                <th className="px-4 py-2 text-left font-medium">Date de naissance</th>
                <th className="px-4 py-2 text-left font-medium">Sexe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50"
                >
                  <td className="px-4 py-2 font-medium text-slate-900">
                    <Link
                      href={`/pro/patients/${p.user_id}`}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{p.phone || '—'}</td>
                  <td className="px-4 py-2 text-slate-600">{p.email || '—'}</td>
                  <td className="px-4 py-2 text-slate-600">
                    {p.birth_date || '—'}
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {p.gender || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

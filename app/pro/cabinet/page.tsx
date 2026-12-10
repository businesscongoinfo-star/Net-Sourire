'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Cabinet {
  id: string;
  name: string;
  slug: string | null;
  address: string | null;
  phone: string | null;
  timezone: string;
  currency: string;
  language: string;
  theme_color: string;
  default_appointment_minutes: number;
}

interface Schedule {
  id: string;
  weekday: number;
  open_time: string | null;
  close_time: string | null;
  is_open: boolean;
}

const WEEKDAYS = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
];

export default function ProCabinetPage() {
  const { cabinetId } = useProAuth();
  const [cabinet, setCabinet] = useState<Cabinet | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!cabinetId) return;
    const { data: cab } = await supabasePro
      .from('cabinets')
      .select('*')
      .eq('id', cabinetId)
      .maybeSingle();
    setCabinet(cab as Cabinet | null);

    const { data: sched } = await supabasePro
      .from('cabinet_schedules')
      .select('id, weekday, open_time, close_time, is_open')
      .eq('cabinet_id', cabinetId);
    setSchedules((sched || []) as Schedule[]);
  };

  useEffect(() => {
    load();
  }, [cabinetId]);

  const updateSchedule = async (
    id: string,
    field: keyof Schedule,
    value: string | boolean,
  ) => {
    setSaving(true);
    const { error } = await supabasePro
      .from('cabinet_schedules')
      .update({ [field]: value } as Record<string, unknown>)
      .eq('id', id);
    if (error) alert(error.message);
    setSaving(false);
    load();
  };

  const updateCabinet = async (field: keyof Cabinet, value: string) => {
    setSaving(true);
    const { error } = await supabasePro
      .from('cabinets')
      .update({ [field]: value } as Record<string, unknown>)
      .eq('id', cabinetId);
    if (error) alert(error.message);
    setSaving(false);
    load();
  };

  if (!cabinet) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        Chargement…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cabinet</h1>
        <p className="mt-1 text-sm text-slate-500">
          Informations et horaires du cabinet
        </p>
      </div>

      {/* Informations générales */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">
          Informations générales
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nom
            </label>
            <input
              value={cabinet.name}
              onChange={(e) => updateCabinet('name', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Téléphone
            </label>
            <input
              value={cabinet.phone || ''}
              onChange={(e) => updateCabinet('phone', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Adresse
            </label>
            <input
              value={cabinet.address || ''}
              onChange={(e) => updateCabinet('address', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Devise
            </label>
            <select
              value={cabinet.currency}
              onChange={(e) => updateCabinet('currency', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="XAF">FCFA (XAF)</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Langue
            </label>
            <select
              value={cabinet.language}
              onChange={(e) => updateCabinet('language', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="fr">Français</option>
              <option value="en">Anglais</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Fuseau horaire
            </label>
            <input
              value={cabinet.timezone}
              onChange={(e) => updateCabinet('timezone', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        {saving && (
          <p className="mt-3 text-xs text-slate-400">Enregistrement…</p>
        )}
      </div>

      {/* Horaires */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">
          Horaires hebdomadaires
        </h2>
        <div className="space-y-2">
          {schedules.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2"
            >
              <span className="w-28 text-sm font-medium text-slate-700">
                {WEEKDAYS[s.weekday]}
              </span>
              <input
                type="checkbox"
                checked={s.is_open}
                onChange={(e) =>
                  updateSchedule(s.id, 'is_open', e.target.checked)
                }
                className="h-4 w-4"
              />
              {s.is_open && (
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={s.open_time || '08:00'}
                    onChange={(e) =>
                      updateSchedule(s.id, 'open_time', e.target.value)
                    }
                    className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
                  />
                  <span className="text-slate-400">—</span>
                  <input
                    type="time"
                    value={s.close_time || '17:00'}
                    onChange={(e) =>
                      updateSchedule(s.id, 'close_time', e.target.value)
                    }
                    className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface ConsentTemplate {
  id: string;
  type: string;
  title: string;
  body: string;
  version: number;
}

export default function ProConsentementsPage() {
  const { cabinetId } = useProAuth();
  const [templates, setTemplates] = useState<ConsentTemplate[]>([]);

  useEffect(() => {
    if (!cabinetId) return;
    (async () => {
      const { data } = await supabasePro
        .from('consent_templates')
        .select('id, type, title, body, version')
        .eq('cabinet_id', cabinetId)
        .order('created_at', { ascending: false });
      setTemplates((data || []) as ConsentTemplate[]);
    })();
  }, [cabinetId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Consentements</h1>
        <p className="mt-1 text-sm text-slate-500">
          Modèles de consentement et conformité
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {templates.map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">{t.title}</h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                v{t.version}
              </span>
            </div>
            <p className="mb-3 text-xs capitalize text-slate-500">{t.type}</p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {t.body}
            </p>
          </div>
        ))}
        {templates.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Aucun modèle de consentement.
          </div>
        )}
      </div>
    </div>
  );
}

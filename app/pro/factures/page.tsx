'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Invoice {
  id: string;
  number: string;
  patient_id: string;
  status: string;
  total: number;
  paid_amount: number;
  issued_at: string;
  due_date: string | null;
}

export default function ProFacturesPage() {
  const { cabinetId } = useProAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    if (!cabinetId) return;
    (async () => {
      const { data } = await supabasePro
        .from('invoices')
        .select('id, number, patient_id, status, total, paid_amount, issued_at, due_date')
        .eq('cabinet_id', cabinetId)
        .order('issued_at', { ascending: false })
        .limit(50);
      setInvoices((data || []) as Invoice[]);
    })();
  }, [cabinetId]);

  const statusColor: Record<string, string> = {
    unpaid: 'bg-red-100 text-red-700',
    partial: 'bg-amber-100 text-amber-700',
    paid: 'bg-green-100 text-green-700',
    cancelled: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Facturation</h1>
        <p className="mt-1 text-sm text-slate-500">
          Factures et paiements du cabinet
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {invoices.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Aucune facture.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">N°</th>
                <th className="px-4 py-2 text-left font-medium">Émis le</th>
                <th className="px-4 py-2 text-left font-medium">Patient</th>
                <th className="px-4 py-2 text-right font-medium">Total</th>
                <th className="px-4 py-2 text-left font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {inv.number}
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {inv.issued_at}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{inv.patient_id}</td>
                  <td className="px-4 py-2 text-right font-medium text-slate-900">
                    {inv.total.toLocaleString('fr-FR')} XAF
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusColor[inv.status] || 'bg-slate-100 text-slate-600'}`}
                    >
                      {inv.status}
                    </span>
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

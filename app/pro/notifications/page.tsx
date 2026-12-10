'use client';

import { useEffect, useState } from 'react';
import { useProAuth } from '@/components/pro/ProAuthProvider';
import { supabasePro } from '@/lib/pro/supabase-client';

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  channel: string;
  is_read: boolean;
  created_at: string;
}

export default function ProNotificationsPage() {
  const { cabinetId, user } = useProAuth();
  const [notifs, setNotifs] = useState<Notification[]>([]);

  const load = async () => {
    if (!cabinetId || !user?.id) return;
    const { data } = await supabasePro
      .from('notifications')
      .select('id, type, title, body, channel, is_read, created_at')
      .eq('cabinet_id', cabinetId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    setNotifs((data || []) as Notification[]);
  };

  useEffect(() => {
    load();
  }, [cabinetId, user?.id]);

  const markRead = async (id: string) => {
    await supabasePro
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        <p className="mt-1 text-sm text-slate-500">
          Rappels et alertes du cabinet
        </p>
      </div>

      <div className="space-y-3">
        {notifs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Aucune notification.
          </div>
        ) : (
          notifs.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border bg-white p-4 ${
                n.is_read
                  ? 'border-slate-200'
                  : 'border-blue-200 bg-blue-50/30'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {n.title}
                    </h3>
                    {!n.is_read && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                  {n.body && (
                    <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(n.created_at).toLocaleString('fr-FR')} ·{' '}
                    {n.channel}
                  </p>
                </div>
                {!n.is_read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Marquer lu
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

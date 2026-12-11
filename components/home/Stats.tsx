import { supabaseServer } from '@/lib/supabase-server';

type Stat = { value: string; label: string };

export default async function Stats() {
  const { data } = await supabaseServer
    .from('admin_settings')
    .select('stats')
    .limit(1)
    .maybeSingle();

  const stats: Stat[] =
    data?.stats ?? [
      { value: '10+', label: "Ans d'expérience" },
      { value: '5 000+', label: 'Patients soignés' },
      { value: '98%', label: 'Taux de satisfaction' },
    ];

  return (
    <section className="bg-brand-blue py-14 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
          {stats.map((stat, i) => (
            <div key={i}>
              <div className="text-4xl font-bold text-brand-green sm:text-5xl">
                {stat.value}
              </div>
              <div className="mt-2 text-sm font-medium text-blue-100">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

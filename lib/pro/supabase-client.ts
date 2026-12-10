'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Client côté client (anon) — pour l'auth et les requêtes RLS du patient/staff.
// Marqué 'use client' : ne jamais être inclus dans le bundle serveur.
export const supabasePro: SupabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  },
);

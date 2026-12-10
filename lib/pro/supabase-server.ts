import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Client côté serveur (service_role) — pour les opérations admin, seeds, exports.
// Ne jamais exposer côté client. Le module est protégé par 'server-only'.
export const supabaseProServer: SupabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  {
    auth: { persistSession: false },
  },
);

// Réf du cabinet démo (peut être surchargée via env)
export const DEMO_CABINET_ID =
  process.env.NEXT_PUBLIC_DEMO_CABINET_ID ||
  '55714021-5888-48ae-a917-a8ba6706d8b7';

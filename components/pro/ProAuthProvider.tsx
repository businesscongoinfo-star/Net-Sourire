'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabasePro } from '@/lib/pro/supabase-client';
import type { AccessContext, AuthUser, CabinetRole } from '@/lib/pro/types';

interface ProAuthState extends AccessContext {
  loading: boolean;
  refresh: () => Promise<void>;
}

const ProAuthContext = createContext<ProAuthState>({
  user: null,
  cabinetId: null,
  role: null,
  isStaff: false,
  isPatient: false,
  employeeId: null,
  loading: true,
  refresh: async () => {},
});

export function ProAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProAuthState>({
    user: null,
    cabinetId: null,
    role: null,
    isStaff: false,
    isPatient: false,
    employeeId: null,
    loading: true,
    refresh: async () => {},
  });

  const refresh = async () => {
    const {
      data: { user },
    } = await supabasePro.auth.getUser();

    if (!user) {
      setState((s) => ({ ...s, user: null, loading: false }));
      return;
    }

    // Récupère le rôle du cabinet
    const { data: roleRow } = await supabasePro
      .from('user_cabinet_roles')
      .select('cabinet_id, role')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    const authUser: AuthUser = {
      id: user.id,
      email: user.email || '',
      email_confirmed_at: user.email_confirmed_at ?? null,
      raw_user_meta_data: (user.user_metadata as Record<string, unknown>) ?? undefined,
      raw_app_meta_data: (user.app_metadata as Record<string, unknown>) ?? undefined,
    };

    if (!roleRow) {
      setState((s) => ({
        ...s,
        user: authUser,
        loading: false,
      }));
      return;
    }

    const cabinetId = roleRow.cabinet_id;
    const role = roleRow.role as CabinetRole;

    let employeeId: string | null = null;
    if (role !== 'patient') {
      const { data: emp } = await supabasePro
        .from('employees')
        .select('id')
        .eq('user_id', user.id)
        .eq('cabinet_id', cabinetId)
        .maybeSingle();
      employeeId = emp?.id ?? null;
    }

    setState((s) => ({
      ...s,
      user: authUser,
      cabinetId,
      role,
      isStaff: role !== 'patient',
      isPatient: role === 'patient',
      employeeId,
      loading: false,
    }));
  };

  useEffect(() => {
    refresh();
    // Auto-refresh du token
    supabasePro.auth.onAuthStateChange(() => {
      refresh();
    });
  }, []);

  return (
    <ProAuthContext.Provider value={{ ...state, refresh }}>
      {children}
    </ProAuthContext.Provider>
  );
}

export function useProAuth() {
  return useContext(ProAuthContext);
}

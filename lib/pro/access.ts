import 'server-only';
import { supabaseProServer, DEMO_CABINET_ID } from './supabase-server';
import {
  ROLE_PERMISSIONS,
  type AccessContext,
  type AuthUser,
  type CabinetRole,
  type Employee,
} from './types';

type PermissionKey = keyof (typeof ROLE_PERMISSIONS)[CabinetRole];

/**
 * Récupère le contexte d'accès complet pour l'utilisateur actuel.
 * Utilisé côté serveur (route handlers, server components).
 * Ne jamais exposer côté client.
 */
export async function getAccessContext(
  userId: string | null | undefined,
): Promise<AccessContext> {
  const empty: AccessContext = {
    user: null,
    cabinetId: null,
    role: null,
    isStaff: false,
    isPatient: false,
    employeeId: null,
  };

  if (!userId) return empty;

  // Récupère le rôle du cabinet démo (ou du premier cabinet de l'utilisateur)
  const { data: roleRow } = await supabaseProServer
    .from('user_cabinet_roles')
    .select('cabinet_id, role')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!roleRow) {
    return { ...empty, user: { id: userId } as AuthUser };
  }

  const cabinetId = roleRow.cabinet_id || DEMO_CABINET_ID;
  const role = roleRow.role as CabinetRole;

  // Récupère l'employé correspondant (si staff)
  let employeeId: string | null = null;
  if (role !== 'patient') {
    const { data: emp } = await supabaseProServer
      .from('employees')
      .select('id')
      .eq('user_id', userId)
      .eq('cabinet_id', cabinetId)
      .maybeSingle();
    employeeId = emp?.id ?? null;
  }

  // Récupère les infos utilisateur
  const { data: userRow } = await supabaseProServer
    .from('auth.users')
    .select('id, email, email_confirmed_at, raw_user_meta_data, raw_app_meta_data')
    .eq('id', userId)
    .maybeSingle();

  const user: AuthUser | null = userRow
    ? {
        id: userRow.id,
        email: userRow.email,
        email_confirmed_at: userRow.email_confirmed_at,
        raw_user_meta_data: userRow.raw_user_meta_data,
        raw_app_meta_data: userRow.raw_app_meta_data,
      }
    : { id: userId } as AuthUser;

  return {
    user,
    cabinetId,
    role,
    isStaff: role !== 'patient',
    isPatient: role === 'patient',
    employeeId,
  };
}

/**
 * Récupère l'employé associé à un utilisateur (pour le planning dentiste).
 */
export async function getEmployeeForUser(
  userId: string,
  cabinetId: string,
): Promise<Employee | null> {
  const { data, error } = await supabaseProServer
    .from('employees')
    .select('*')
    .eq('user_id', userId)
    .eq('cabinet_id', cabinetId)
    .maybeSingle();
  if (error || !data) return null;
  return data as Employee;
}

/**
 * Vérifie une permission côté serveur (défense en profondeur — RLS reste la
 * source de vérité). Retourne false si le contexte n'a pas la permission.
 */
export function checkPermission(
  ctx: AccessContext,
  perm: PermissionKey,
): boolean {
  if (!ctx.role) return false;
  return ROLE_PERMISSIONS[ctx.role][perm];
}

/**
 * Journalise une action sensible dans audit_logs.
 * Le journal est immuable — aucune suppression possible.
 */
export async function audit(params: {
  actorId: string | null;
  actorRole?: string | null;
  cabinetId: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}): Promise<void> {
  await supabaseProServer.from('audit_logs').insert({
    cabinet_id: params.cabinetId,
    actor_id: params.actorId,
    actor_role: params.actorRole ?? null,
    action: params.action,
    entity: params.entity ?? null,
    entity_id: params.entityId ?? null,
    before: params.before ?? null,
    after: params.after ?? null,
  });
}

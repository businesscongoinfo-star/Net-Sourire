// Types métier pour Net Sourire Pro
// Source de vérité : db/schema.sql

export type CabinetRole =
  | 'owner'
  | 'director'
  | 'dentist'
  | 'assistant'
  | 'secretary'
  | 'accountant'
  | 'patient';

export const CABINET_ROLES: CabinetRole[] = [
  'owner',
  'director',
  'dentist',
  'assistant',
  'secretary',
  'accountant',
  'patient',
];

// --- Auth ---
export interface UserCabinetRole {
  id: string;
  user_id: string;
  cabinet_id: string;
  role: CabinetRole;
  created_at: string;
  updated_at: string;
}

export interface Cabinet {
  id: string;
  owner_id: string;
  name: string;
  slug: string | null;
  address: string | null;
  phone: string | null;
  timezone: string;
  currency: string;
  language: string;
  default_appointment_minutes: number;
  is_active: boolean;
  theme_color: string;
  created_at: string;
  updated_at: string;
}

// --- Employés (RH) ---
export interface Employee {
  id: string;
  user_id: string | null;
  cabinet_id: string;
  role: CabinetRole;
  position: string | null;
  full_name: string;
  hire_date: string | null;
  status: 'active' | 'leave' | 'suspended' | 'departed';
  salary: number | null;
  commission_type: 'none' | 'per_service' | 'percentage' | null;
  commission_rate: number | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeSchedule {
  id: string;
  employee_id: string;
  cabinet_id: string;
  weekday: number; // 0 = dimanche, 6 = samedi
  start_time: string;
  end_time: string;
  is_workday: boolean;
}

// --- Rendez-vous ---
export type AppointmentType = 'scheduled' | 'emergency' | 'followup';

export interface Appointment {
  id: string;
  cabinet_id: string | null;
  patient_id: string | null;
  dentist_id: string | null;
  start_time: string | null;
  end_time: string | null;
  type: AppointmentType;
  is_urgency: boolean;
  notes_internal: string | null;
  source: 'web' | 'staff' | 'portal' | 'emergency';
  status: string;
  created_at: string;
  // Champs legacy du site existant
  date?: string;
  time?: string;
  service?: string;
  notes?: string;
  patient_name?: string;
}

export interface SlotBlock {
  id: string;
  cabinet_id: string;
  dentist_id: string | null;
  start_time: string;
  end_time: string;
  reason: string | null;
}

export interface Waitlist {
  id: string;
  cabinet_id: string;
  patient_id: string;
  service_id: string | null;
  status: 'pending' | 'notified' | 'converted' | 'cancelled';
  created_at: string;
}

// --- Consentements ---
export interface ConsentTemplate {
  id: string;
  cabinet_id: string;
  type: string;
  title: string;
  body: string;
  version: number;
  is_active: boolean;
}

export interface Consent {
  id: string;
  patient_id: string;
  cabinet_id: string;
  type: string;
  granted: boolean;
  text: string | null;
  signed_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

// --- Dossier patient ---
export interface PatientProfile {
  id: string;
  user_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  gender: string | null;
  address: string | null;
  cabinet_id: string | null;
  blood_group: string | null;
  allergies: string | null;
  notes: string | null;
  created_at: string;
}

export interface PatientMedical {
  id: string;
  patient_id: string;
  cabinet_id: string;
  allergies: string[];
  medications: string[];
  conditions: string[];
  pregnancy: boolean;
  anticoagulants: boolean;
  medical_history: string | null;
  notes_visible: string | null;
  notes_internal: string | null;
  updated_at: string;
  created_at: string;
}

// --- Audit ---
export interface AuditLog {
  id: string;
  cabinet_id: string | null;
  actor_id: string | null;
  actor_role: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
}

// --- Notifications ---
export interface Notification {
  id: string;
  cabinet_id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  channel: 'portal' | 'sms' | 'whatsapp' | 'email';
  payload: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
}

// --- Utilisateur auth ---
export interface AuthUser {
  id: string;
  email: string;
  email_confirmed_at: string | null;
  raw_user_meta_data?: Record<string, unknown>;
  raw_app_meta_data?: Record<string, unknown>;
}

// --- Contexte d'accès ---
export interface AccessContext {
  user: AuthUser | null;
  cabinetId: string | null;
  role: CabinetRole | null;
  isStaff: boolean;
  isPatient: boolean;
  employeeId: string | null;
}

// Permissions par rôle (front et serveur)
// Détail des permissions côté serveur est dans RLS.
export const ROLE_PERMISSIONS: Record<
  CabinetRole,
  {
    canAccessClinical: boolean;
    canManageTeam: boolean;
    canManageBilling: boolean;
    canManageStock: boolean;
    canManageAppointments: boolean;
    canManageAppointmentsAll: boolean;
    canViewAudit: boolean;
    canManageCabinet: boolean;
  }
> = {
  owner: {
    canAccessClinical: true,
    canManageTeam: true,
    canManageBilling: true,
    canManageStock: true,
    canManageAppointments: true,
    canManageAppointmentsAll: true,
    canViewAudit: true,
    canManageCabinet: true,
  },
  director: {
    canAccessClinical: true,
    canManageTeam: false,
    canManageBilling: true,
    canManageStock: true,
    canManageAppointments: true,
    canManageAppointmentsAll: true,
    canViewAudit: true,
    canManageCabinet: false,
  },
  dentist: {
    canAccessClinical: true,
    canManageTeam: false,
    canManageBilling: false,
    canManageStock: false,
    canManageAppointments: true,
    canManageAppointmentsAll: false,
    canViewAudit: false,
    canManageCabinet: false,
  },
  assistant: {
    canAccessClinical: true,
    canManageTeam: false,
    canManageBilling: false,
    canManageStock: true,
    canManageAppointments: false,
    canManageAppointmentsAll: false,
    canViewAudit: false,
    canManageCabinet: false,
  },
  secretary: {
    canAccessClinical: false,
    canManageTeam: false,
    canManageBilling: true,
    canManageStock: false,
    canManageAppointments: true,
    canManageAppointmentsAll: true,
    canViewAudit: false,
    canManageCabinet: false,
  },
  accountant: {
    canAccessClinical: false,
    canManageTeam: false,
    canManageBilling: true,
    canManageStock: false,
    canManageAppointments: false,
    canManageAppointmentsAll: false,
    canViewAudit: false,
    canManageCabinet: false,
  },
  patient: {
    canAccessClinical: false,
    canManageTeam: false,
    canManageBilling: false,
    canManageStock: false,
    canManageAppointments: false,
    canManageAppointmentsAll: false,
    canViewAudit: false,
    canManageCabinet: false,
  },
};

export function hasPermission(
  role: CabinetRole | null,
  perm: keyof (typeof ROLE_PERMISSIONS)[CabinetRole],
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role][perm];
}

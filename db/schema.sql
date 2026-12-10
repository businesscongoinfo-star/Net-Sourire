-- =============================================================================
-- Net Sourire Pro — Schéma de base de données complet (modules A à Z)
-- Base : PostgreSQL via Supabase. Ce fichier est la source de vérité.
-- Ordre : tables créées dans l'ordre de dépendance ; FK croisées reportées
--        dans le bloc final « contraintes externes » (après toutes les tables).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- MODULE B — CABINETS (créé en premier : tout dépend de lui)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cabinets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  name varchar(200) NOT NULL,
  slug varchar(100) UNIQUE,
  address text,
  phone varchar(50),
  latitude numeric(9,6),
  longitude numeric(9,6),
  timezone varchar(60) DEFAULT 'Africa/Brazzaville',
  currency varchar(10) DEFAULT 'XAF',
  language varchar(10) DEFAULT 'fr',
  default_appointment_minutes integer DEFAULT 30,
  min_booking_hours integer DEFAULT 24,
  max_booking_days integer DEFAULT 30,
  logo_url text,
  theme_color varchar(20) DEFAULT '#0B6E99',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cabinet_schedules (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  open_time time,
  close_time time,
  is_open boolean DEFAULT true,
  UNIQUE (cabinet_id, weekday)
);

CREATE TABLE IF NOT EXISTS public.cabinet_closures (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  reason varchar(200),
  UNIQUE (cabinet_id, date)
);

CREATE TABLE IF NOT EXISTS public.cabinet_settings_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  field varchar(100) NOT NULL,
  old_value text,
  new_value text,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  changed_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE A — AUTHENTIFICATION ET COMPTES
-- ---------------------------------------------------------------------------
-- Extension de la table existante patient_profiles (cabinets déjà créés)
ALTER TABLE public.patient_profiles
  ADD COLUMN IF NOT EXISTS cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS birth_date date,
  ADD COLUMN IF NOT EXISTS sex varchar(20),
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS emergency_contact text,
  ADD COLUMN IF NOT EXISTS insurance text,
  ADD COLUMN IF NOT EXISTS profession text,
  ADD COLUMN IF NOT EXISTS treating_physician text,
  ADD COLUMN IF NOT EXISTS source varchar(50) DEFAULT 'web';

CREATE TABLE IF NOT EXISTS public.user_cabinet_roles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  role varchar(30) NOT NULL CHECK (role IN ('owner','director','dentist','assistant','secretary','accountant','patient')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, cabinet_id)
);

CREATE TABLE IF NOT EXISTS public.otp_codes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  target varchar(255) NOT NULL,
  code varchar(10) NOT NULL,
  purpose varchar(50) NOT NULL CHECK (purpose IN ('signup','login','reset')),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  attempts smallint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.account_locks (
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  locked_until timestamptz NOT NULL,
  failed_attempts smallint DEFAULT 0,
  last_failed_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  role varchar(30) NOT NULL,
  target varchar(255) NOT NULL,
  token uuid NOT NULL UNIQUE,
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.totp_secrets (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  secret text NOT NULL,
  confirmed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE C — CONSENTEMENTS ET CONFORMITÉ
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consent_templates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  type varchar(50) NOT NULL,
  title varchar(200) NOT NULL,
  body text NOT NULL,
  version integer DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  type varchar(50) NOT NULL CHECK (type IN ('data_processing','data_sharing','marketing','before_after_photos','informed_surgery','informed_implant','informed_ortho','informed_anesthesia')),
  granted boolean NOT NULL,
  text text,
  signature_data text,
  ip inet,
  signed_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE D — DOSSIER PATIENT
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.patient_medical (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  allergies text[],
  medications text[],
  conditions text[],
  pregnancy boolean DEFAULT false,
  anticoagulants boolean DEFAULT false,
  medical_history text,
  notes_visible text,
  notes_internal text,
  last_anamnesis_at date,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE (patient_id, cabinet_id)
);

CREATE TABLE IF NOT EXISTS public.patient_documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  title varchar(255) NOT NULL,
  kind varchar(50) NOT NULL CHECK (kind IN ('radiography','quote','letter','result','consent','invoice','other')),
  storage_path text NOT NULL,
  mime_type varchar(100),
  size_bytes integer,
  tooth_id varchar(20),
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.patient_merge_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  kept_patient_id uuid NOT NULL,
  merged_patient_id uuid NOT NULL,
  merged_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE E — ÉQUIPE ET EMPLOYÉS (RH)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.employees (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  role varchar(30) NOT NULL,
  position varchar(100),
  full_name varchar(200) NOT NULL,
  hire_date date,
  status varchar(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active','leave','suspended','departed')),
  contract_path text,
  salary numeric(14,2),
  commission_type varchar(30) CHECK (commission_type IN ('none','per_service','percentage')),
  commission_rate numeric(6,4),
  leaving_date date,
  transferred_to uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.employee_schedules (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_workday boolean DEFAULT true,
  UNIQUE (employee_id, weekday)
);

CREATE TABLE IF NOT EXISTS public.employee_leaves (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  reason text,
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.employee_attendance (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  clock_in timestamptz,
  clock_out timestamptz,
  UNIQUE (employee_id, date)
);

CREATE TABLE IF NOT EXISTS public.employee_qualifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  diploma varchar(200),
  order_number varchar(100),
  expiry_date date,
  document_path text,
  alert_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.employee_permissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id uuid REFERENCES public.employees(id) ON DELETE CASCADE NOT NULL,
  permission varchar(100) NOT NULL,
  granted boolean NOT NULL DEFAULT true,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (employee_id, permission)
);

-- ---------------------------------------------------------------------------
-- MODULE T — PLANS DE TRAITEMENT (avant devis : les devis y renvoient)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.treatment_plan_templates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  name varchar(200) NOT NULL,
  steps jsonb NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.treatment_plans (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  dentist_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  status varchar(30) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','completed','cancelled')),
  template_id uuid REFERENCES public.treatment_plan_templates(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.treatment_plan_steps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id uuid REFERENCES public.treatment_plans(id) ON DELETE CASCADE NOT NULL,
  sequence integer NOT NULL,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  tooth_id varchar(20),
  description text,
  priority varchar(20) DEFAULT 'normal',
  est_cost numeric(14,2) DEFAULT 0,
  est_duration_minutes integer,
  status varchar(30) NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed','accepted','planned','done','refused')),
  appointment_id uuid,   -- FK reportée (appointments créé plus tard)
  updated_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE F — FACTURATION, DEVIS ET PAIEMENTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quotes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','accepted','refused','expired')),
  total numeric(14,2) NOT NULL DEFAULT 0,
  plan_id uuid REFERENCES public.treatment_plans(id) ON DELETE SET NULL,
  sent_at timestamptz,
  accepted_at timestamptz,
  signature_data text,
  ip inet,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.quote_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  quote_id uuid REFERENCES public.quotes(id) ON DELETE CASCADE NOT NULL,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  description varchar(255),
  quantity integer DEFAULT 1,
  unit_price numeric(14,2) NOT NULL DEFAULT 0,
  total numeric(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  number varchar(50) UNIQUE NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','partial','paid','cancelled')),
  total numeric(14,2) NOT NULL DEFAULT 0,
  paid_amount numeric(14,2) NOT NULL DEFAULT 0,
  insurance_amount numeric(14,2) NOT NULL DEFAULT 0,
  patient_amount numeric(14,2) NOT NULL DEFAULT 0,
  issued_at date DEFAULT (CURRENT_DATE),
  due_date date,
  cancelled_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE CASCADE NOT NULL,
  description varchar(255),
  quantity integer DEFAULT 1,
  unit_price numeric(14,2) NOT NULL DEFAULT 0,
  total numeric(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  invoice_id uuid,   -- FK reportée
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(14,2) NOT NULL,
  method varchar(30) NOT NULL CHECK (method IN ('cash','card','transfer','mobile_money','check')),
  reference varchar(100),
  provider varchar(50),
  received_at timestamptz DEFAULT now(),
  recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoice_installments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE CASCADE NOT NULL,
  due_date date NOT NULL,
  amount numeric(14,2) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','overdue'))
);

CREATE TABLE IF NOT EXISTS public.cash_registers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  opened_at timestamptz,
  closed_at timestamptz,
  opening_balance numeric(14,2) DEFAULT 0,
  closing_balance numeric(14,2),
  variance numeric(14,2),
  note text,
  closed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  UNIQUE (cabinet_id, date)
);

CREATE TABLE IF NOT EXISTS public.expenses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  category varchar(100) NOT NULL,
  amount numeric(14,2) NOT NULL,
  expense_date date NOT NULL,
  description text,
  proof_path text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE G — STOCKS ET FOURNISSEURS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  reference varchar(100) NOT NULL,
  name varchar(255) NOT NULL,
  category varchar(100),
  lot varchar(100),
  expiry_date date,
  unit varchar(20) DEFAULT 'pcs',
  stock_quantity numeric(14,3) NOT NULL DEFAULT 0,
  min_stock numeric(14,3) DEFAULT 0,
  unit_cost numeric(14,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  type varchar(20) NOT NULL CHECK (type IN ('in','out','adjust','return')),
  quantity numeric(14,3) NOT NULL,
  reason varchar(255),
  appointment_id uuid,   -- FK reportée
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.suppliers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  name varchar(200) NOT NULL,
  contact varchar(255),
  phone varchar(50),
  lead_time_days integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','received')),
  total numeric(14,2) DEFAULT 0,
  ordered_at date DEFAULT (CURRENT_DATE),
  received_at date,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE H — HYGIÈNE ET STÉRILISATION
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.instruments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  name varchar(200) NOT NULL,
  code varchar(100) UNIQUE,
  state varchar(30) NOT NULL DEFAULT 'available' CHECK (state IN ('available','in_use','to_sterilize','used','maintenance')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sterilization_cycles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  instrument_ids uuid[],
  date timestamptz NOT NULL DEFAULT now(),
  operator_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  temperature numeric(6,2),
  pressure numeric(8,2),
  duration_minutes integer,
  biological_test varchar(20) CHECK (biological_test IN ('pending','pass','fail')),
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.dasri_registers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  waste_type varchar(100) NOT NULL,
  quantity numeric(10,2) NOT NULL,
  date date NOT NULL DEFAULT (CURRENT_DATE),
  removal_slip_path text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE I — IMAGERIE ET RADIOLOGIE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.imaging_studies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  study_type varchar(50) NOT NULL CHECK (study_type IN ('periapical','panoramic','cephalometric','occlusal','other')),
  tooth_id varchar(20),
  storage_path text NOT NULL,
  thumbnail_path text,
  mime_type varchar(100),
  taken_at date,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE J — JOURNAL D'AUDIT ET SÉCURITÉ
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role varchar(30),
  action varchar(100) NOT NULL,
  entity varchar(50),
  entity_id uuid,
  before jsonb,
  after jsonb,
  ip inet,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE K — ACCUEIL ET SALLE D'ATTENTE (appointments créés plus tard)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.waiting_queue (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id uuid,   -- FK reportée
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'waiting' CHECK (status IN ('arrived','waiting','in_care','done')),
  arrived_at timestamptz,
  display_number integer,
  updated_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE L — LABORATOIRE ET PROTHÈSES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.laboratories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  name varchar(200) NOT NULL,
  contact varchar(255),
  phone varchar(50),
  lead_time_days integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.prosthesis_orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lab_id uuid REFERENCES public.laboratories(id) ON DELETE SET NULL,
  tooth_id varchar(20),
  kind varchar(50) NOT NULL CHECK (kind IN ('crown','bridge','denture','appliance','implant')),
  spec jsonb,
  shade varchar(20),
  status varchar(30) NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','sent','received','tried','delivered')),
  due_date date,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE M — MESSAGERIE ET COMMUNICATION
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sender_type varchar(20) NOT NULL CHECK (sender_type IN ('patient','staff')),
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  content text NOT NULL,
  channel varchar(20) NOT NULL DEFAULT 'portal' CHECK (channel IN ('portal','sms','whatsapp','email')),
  assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_marketing boolean DEFAULT false,
  read_by_patient boolean DEFAULT false,
  read_by_staff boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.message_templates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  kind varchar(50) NOT NULL CHECK (kind IN ('reminder','thanks','followup','birthday','unpaid')),
  title varchar(200),
  body text NOT NULL,
  channel varchar(20) DEFAULT 'sms',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE N — NOTIFICATIONS ET RAPPELS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type varchar(50) NOT NULL,
  title varchar(200) NOT NULL,
  body text,
  channel varchar(20) DEFAULT 'portal',
  payload jsonb,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  channel varchar(20) NOT NULL CHECK (channel IN ('portal','sms','whatsapp','email')),
  enabled boolean DEFAULT true,
  UNIQUE (user_id, cabinet_id, channel)
);

-- ---------------------------------------------------------------------------
-- MODULE O — ODONTOGRAMME (FDI)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tooth_conditions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tooth_number varchar(10) NOT NULL,
  face varchar(2) CHECK (face IN ('V','M','D','O','P','L')),
  status varchar(30) NOT NULL CHECK (status IN ('healthy','caries','filled','crown','implant','missing','to_extract','root_canal')),
  treated_at timestamptz,
  appointment_id uuid,   -- FK reportée
  dentist_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE P — RENDEZ-VOUS (extension de la table existante)
-- appointments créé maintenant : les FK reportées plus haut peuvent être ajoutées
-- ---------------------------------------------------------------------------
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS patient_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dentist_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS start_time timestamptz,
  ADD COLUMN IF NOT EXISTS end_time timestamptz,
  ADD COLUMN IF NOT EXISTS type varchar(30) DEFAULT 'scheduled' CHECK (type IN ('scheduled','emergency','followup')),
  ADD COLUMN IF NOT EXISTS is_urgency boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS notes_internal text,
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz,
  ADD COLUMN IF NOT EXISTS source varchar(30) DEFAULT 'web' CHECK (source IN ('web','staff','portal','emergency'));

CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_dentist_start ON public.appointments(dentist_id, start_time);
CREATE INDEX IF NOT EXISTS idx_appointments_cabinet_start ON public.appointments(cabinet_id, start_time);

CREATE TABLE IF NOT EXISTS public.slot_blocks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  dentist_id uuid REFERENCES public.employees(id) ON DELETE CASCADE,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  reason varchar(200),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.waitlists (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','notified','converted','cancelled')),
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE Q — FORMULAIRES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.form_definitions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  key varchar(100) NOT NULL,
  title varchar(200) NOT NULL,
  fields jsonb NOT NULL,
  frequency varchar(30) DEFAULT 'once' CHECK (frequency IN ('once','annual','per_service')),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.form_responses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id uuid REFERENCES public.form_definitions(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  appointment_id uuid,   -- FK reportée
  data jsonb NOT NULL,
  submitted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE U — URGENCES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.emergencies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  pain_level smallint NOT NULL CHECK (pain_level BETWEEN 0 AND 10),
  since_hours integer,
  has_swelling boolean DEFAULT false,
  has_fever boolean DEFAULT false,
  triage varchar(30) NOT NULL DEFAULT 'routine' CHECK (triage IN ('routine','priority','critical')),
  status varchar(30) NOT NULL DEFAULT 'new' CHECK (status IN ('new','acknowledged','in_care','resolved')),
  message text,
  handled_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE V — VISIOCONSULTATION (optionnel)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.teleconsultations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  appointment_id uuid,   -- FK reportée
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  link text,
  expires_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  report text,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE W — INTÉGRATIONS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.integration_configs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  kind varchar(50) NOT NULL CHECK (kind IN ('mobile_money','card','whatsapp','sms','google_calendar','outlook','accounting')),
  config jsonb NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.integration_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  kind varchar(50) NOT NULL,
  direction varchar(10) NOT NULL CHECK (direction IN ('in','out')),
  status varchar(20) NOT NULL CHECK (status IN ('success','failure','pending')),
  payload jsonb,
  response jsonb,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE X — EXPORT, IMPORT ET MIGRATION
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.export_jobs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  format varchar(20) NOT NULL CHECK (format IN ('csv','json','pdf')),
  scope jsonb NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'running' CHECK (status IN ('running','done','failed')),
  file_path text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.import_jobs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  format varchar(20) NOT NULL CHECK (format IN ('csv','xlsx')),
  mapping jsonb NOT NULL,
  preview jsonb,
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','preview','importing','done','failed')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE Y — FIDÉLITÉ, PARRAINAGE, RAPPEL DE CONTRÔLE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.loyalty_points (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  points integer NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE (cabinet_id, patient_id)
);

CREATE TABLE IF NOT EXISTS public.loyalty_rewards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  name varchar(200) NOT NULL,
  cost_points integer NOT NULL,
  is_active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.referrals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  referrer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  referred_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  code varchar(30) NOT NULL UNIQUE,
  status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed')),
  bonus_given boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.control_reminders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label varchar(200) NOT NULL,
  interval_months integer NOT NULL DEFAULT 6,
  last_done_at date,
  next_due_at date,
  created_at timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- MODULE Z — ZÉRO PAPIER
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.e_signatures (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  document_id uuid,
  document_type varchar(50) NOT NULL,
  signer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  signature_data text,
  document_hash text,
  ip inet,
  signed_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  cabinet_id uuid REFERENCES public.cabinets(id) ON DELETE CASCADE NOT NULL,
  patient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  storage_path text,
  content jsonb,
  status varchar(30) NOT NULL DEFAULT 'draft',
  retention_until date,
  signature_id uuid REFERENCES public.e_signatures(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- =============================================================================
-- CONTRAINTES EXTERNES (FK croisées reportées : toutes les tables existent)
-- =============================================================================
ALTER TABLE public.treatment_plan_steps
  ADD CONSTRAINT fk_tps_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE SET NULL;
ALTER TABLE public.payments
  ADD CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE;
ALTER TABLE public.stock_movements
  ADD CONSTRAINT fk_sm_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE SET NULL;
ALTER TABLE public.waiting_queue
  ADD CONSTRAINT fk_wq_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE CASCADE;
ALTER TABLE public.tooth_conditions
  ADD CONSTRAINT fk_tc_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE SET NULL;
ALTER TABLE public.form_responses
  ADD CONSTRAINT fk_fr_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE SET NULL;
ALTER TABLE public.teleconsultations
  ADD CONSTRAINT fk_tc_appointment FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE CASCADE;

-- =============================================================================
-- FONCTIONS DE RBAC (rôles et permissions)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.user_role(uid uuid, cab uuid)
RETURNS varchar LANGUAGE sql STABLE AS $$
  SELECT role FROM public.user_cabinet_roles
  WHERE user_id = uid AND cabinet_id = cab LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_cabinet_staff(uid uuid, cab uuid)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_cabinet_roles
    WHERE user_id = uid AND cabinet_id = cab AND role <> 'patient'
  )
$$;

CREATE OR REPLACE FUNCTION public.employee_has_permission(emp_id uuid, perm varchar)
RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    (SELECT granted FROM public.employee_permissions WHERE employee_id = emp_id AND permission = perm),
    false
  )
$$;

-- =============================================================================
-- RLS — RÈGLE DE SÉCURITÉ DE LA BASE
-- =============================================================================
-- service_role : accès total partout.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'user_cabinet_roles','otp_codes','account_locks','invitations','totp_secrets',
    'cabinets','cabinet_schedules','cabinet_closures','cabinet_settings_history',
    'consents','consent_templates','patient_medical','patient_documents','patient_merge_log',
    'employees','employee_schedules','employee_leaves','employee_attendance','employee_qualifications','employee_permissions',
    'quotes','quote_items','invoices','invoice_items','payments','invoice_installments','cash_registers','expenses',
    'products','stock_movements','suppliers','purchase_orders','instruments','sterilization_cycles','dasri_registers',
    'imaging_studies','audit_logs','waiting_queue','laboratories','prosthesis_orders',
    'messages','message_templates','notifications','notification_preferences','tooth_conditions',
    'appointments','slot_blocks','waitlists','form_definitions','form_responses',
    'treatment_plans','treatment_plan_steps','treatment_plan_templates','emergencies',
    'teleconsultations','integration_configs','integration_logs','export_jobs','import_jobs',
    'loyalty_points','loyalty_rewards','referrals','control_reminders','e_signatures','documents'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "svc_all_%1$I" ON public.%1$I FOR ALL USING (auth.role() = ''service_role'') WITH CHECK (auth.role() = ''service_role'')', t);
  END LOOP;
END $$;

-- Activation RLS (les tables nouvelles n'ont pas encore RLS activé)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'user_cabinet_roles','otp_codes','account_locks','invitations','totp_secrets',
    'cabinets','cabinet_schedules','cabinet_closures','cabinet_settings_history',
    'consents','consent_templates','patient_medical','patient_documents','patient_merge_log',
    'employees','employee_schedules','employee_leaves','employee_attendance','employee_qualifications','employee_permissions',
    'quotes','quote_items','invoices','invoice_items','payments','invoice_installments','cash_registers','expenses',
    'products','stock_movements','suppliers','purchase_orders','instruments','sterilization_cycles','dasri_registers',
    'imaging_studies','audit_logs','waiting_queue','laboratories','prosthesis_orders',
    'messages','message_templates','notifications','notification_preferences','tooth_conditions',
    'slot_blocks','waitlists','form_definitions','form_responses',
    'treatment_plans','treatment_plan_steps','treatment_plan_templates','emergencies',
    'teleconsultations','integration_configs','integration_logs','export_jobs','import_jobs',
    'loyalty_points','loyalty_rewards','referrals','control_reminders','e_signatures','documents'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%1$I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

-- Politiques patient : accès lecture seule à ses propres données
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'consents','patient_medical','patient_documents','imaging_studies','tooth_conditions',
    'appointments','quotes','invoices','payments','messages','notifications',
    'treatment_plans','treatment_plan_steps','form_responses','documents','loyalty_points',
    'referrals','control_reminders','prosthesis_orders','teleconsultations'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "patient_read_own_%1$I" ON public.%1$I FOR SELECT USING (auth.uid() = patient_id)', t);
    -- écriture patient : sur les tables où il crée lui-même
    IF t IN ('messages','notifications','form_responses','treatment_plan_steps') THEN
      EXECUTE format('CREATE POLICY "patient_write_own_%1$I" ON public.%1$I FOR INSERT WITH CHECK (auth.uid() = patient_id)', t);
      EXECUTE format('CREATE POLICY "patient_update_own_%1$I" ON public.%1$I FOR UPDATE USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id)', t);
    END IF;
  END LOOP;
END $$;

-- Politiques staff : accès selon le rôle via fonctions
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'cabinets','cabinet_schedules','cabinet_closures','cabinet_settings_history',
    'employees','employee_schedules','employee_leaves','employee_attendance','employee_qualifications','employee_permissions',
    'patient_medical','patient_documents','patient_merge_log','consents','consent_templates',
    'quotes','quote_items','invoices','invoice_items','payments','invoice_installments','cash_registers','expenses',
    'products','stock_movements','suppliers','purchase_orders','instruments','sterilization_cycles','dasri_registers',
    'imaging_studies','tooth_conditions','appointments','slot_blocks','waitlists','waiting_queue',
    'laboratories','prosthesis_orders','messages','message_templates','notifications','notification_preferences',
    'treatment_plans','treatment_plan_steps','treatment_plan_templates','emergencies','teleconsultations',
    'integration_configs','integration_logs','export_jobs','import_jobs','loyalty_points','loyalty_rewards',
    'referrals','control_reminders','e_signatures','documents','form_definitions','form_responses'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "staff_all_%1$I" ON public.%1$I FOR ALL USING (public.is_cabinet_staff(auth.uid(), cabinet_id)) WITH CHECK (public.is_cabinet_staff(auth.uid(), cabinet_id))', t);
  END LOOP;
END $$;

-- Politiques d'inscription patient (les profils sont publics en lecture via anon)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['patient_profiles']
  LOOP
    EXECUTE format('CREATE POLICY "anon_read_profile_%1$I" ON public.%1$I FOR SELECT USING (auth.role() = ''anon'')', t);
    EXECUTE format('CREATE POLICY "patient_own_%1$I" ON public.%1$I FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)', t);
  END LOOP;
END $$;

-- Index d'audit et de recherche
CREATE INDEX IF NOT EXISTS idx_audit_actor ON public.audit_logs(actor_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON public.audit_logs(entity, entity_id);
CREATE INDEX IF NOT EXISTS idx_tooth_patient ON public.tooth_conditions(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_patient ON public.invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

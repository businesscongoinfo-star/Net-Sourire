# Hypothèses — Net Sourire Pro

Ce fichier recense les hypothèses prises pour avancer en cas d'ambiguïté.
Chaque hypothèse est raisonnable, documentée, et peut être revue plus tard.

## 1. Environnement technique

- **Hébergement** : Vercel pour l'application Next.js ; Supabase (PostgreSQL) pour la
  base de données, l'authentification et le stockage.
- **Réf de projet Supabase** : `sskqhiyebnlvdntmmhjb` (projet réutilisé, quota
  gratuit atteint — ne pas créer de nouveau projet).
- **Devise** : FCFA (XAF) par défaut, définie au niveau du cabinet dans
  `cabinets.currency`.
- **Langue** : français par défaut, anglais optionnel via `cabinets.language`.

## 2. Données et modèle métier

- **Un seul cabinet par instance** de l'application Net Sourire Pro. Le schéma
  supporte plusieurs cabinets (`cabinets`), mais le déploiement actuel est
  pensé pour un cabinet. Multi-cabinet est une évolution future.
- **Propriétaire** : l'utilisateur `owner` détient le cabinet et gère
  l'abonnement, l'équipe et les permissions. Le 2FA TOTP est requis pour lui.
- **Directeur** : rôle de supervision sans gestion d'abonnement.
- **Dentiste** : gère ses propres patients, soins, ordonnances et planning.
- **Assistant dentaire** : gère les dossiers du jour et les stocks.
- **Secrétaire** : gère planning, RDV, facturation simple et fiches patients
  sans données cliniques.
- **Comptable** : gère factures, caisse, exports ; **pas d'accès aux données
  cliniques**. Cette restriction est appliquée côté front et via RLS.
- **Patient** : voit uniquement son propre dossier, ses RDV, documents,
  factures et messages. **Jamais le dossier d'un autre patient.**

## 3. Sécurité et confidentialité

- **RLS activé** sur toutes les tables de Net Sourire Pro. Politiques :
  - `svc_all_*` : accès total pour `service_role`.
  - `staff_all_*` : accès pour tout utilisateur avec un rôle de cabinet
    non-patient (via `is_cabinet_staff`).
  - `patient_read_own_*` : lecture pour un patient sur ses propres données
    (via `auth.uid() = patient_id`).
  - `patient_write_own_*` : écriture patient sur `messages`, `form_responses`.
  - `user_*_own_*` : pour `notifications` (colonne `user_id`).
  - `owner_cabinets`, `staff_read_cabinets` : accès à la table `cabinets`.
- **Journal d'audit immuable** (`audit_logs`) : aucune suppression possible,
  même par le propriétaire. Les actions sensibles sont journalisées.
- **Règle de facturation** : une facture payée ne se modifie pas, elle s'annule
  par avoir.
- **Chiffrement** : les données sensibles (données médicales) sont stockées en
  base avec accès par rôle. Le chiffrement au repos est géré par Supabase.

## 4. Rendez-vous et planning

- La table legacy `appointments` est étendue avec `cabinet_id`, `patient_id`,
  `dentist_id`, `start_time`, `end_time`, `type`, `is_urgency`, etc.
- Les créneaux sont générés dynamiquement à partir des `employee_schedules`
  et des `slot_blocks`.
- Les urgences (`emergencies`) créent une demande triée (routine / prioritaire /
  critique) qui peut convertir en RDV.

## 5. Modules et phases

- **Phase 1** : A (accès), B (cabinet), C (consentements), D (dossier),
  E (équipe), P (RDV), N (rappels).
- **Phase 2** : O (odontogramme), T (plans de traitement), F (facturation),
  Q (formulaires), Z (documents).
- **Phase 3** : G (stocks), H (stérilisation), I (imagerie), L (prothèses),
  U (urgences), M (messagerie), K (accueil).
- **Phase 4** : J (audit), R (rapports), S (vitrine), V (visio), W
  (intégrations), X (données), Y (fidélité).

## 6. Données de démonstration

- **1 cabinet fictif** : « Net Sourire Pro — Cabinet Démo »
  (id `55714021-5888-48ae-a917-a8ba6706d8b7`).
- **3 dentistes** : Dr Chantal Mabia, Dr Arnaud Kouassi, Dr Remi Obame.
- **200 patients** générés (utilisateurs `patient101` à `patient300`).
- **6 employés** : 3 dentistes + assistant + secrétaire + comptable.
- **3 modèles de consentement** : traitement des données, chirurgie, implant.

## 7. Authentification

- **OTP** par SMS/email pour l'inscription, la connexion et la réinitialisation
  (`otp_codes`).
- **TOTP 2FA** pour le propriétaire (`totp_secrets`).
- **Invitations** pour les membres du cabinet (`invitations` avec token unique).
- **Compte lock** après échecs de connexion (`account_locks`).

## 8. Intégrations

- **Mobile Money**, **WhatsApp Business**, **SMS** (Resend), **Google Calendar**,
  **Outlook**, **comptabilité** : configurés via `integration_configs`, avec
  journalisation dans `integration_logs`.
- Les intégrations ne sont pas encore activées (pas de clés réelles). Le
  schéma est prêt ; activation est une étape ultérieure.

## 9. Tests

- Tests unitaires et d'intégration > 80 % de couverture.
- Tests E2E par rôle (patient ne voit jamais un autre dossier).
- Tests de sécurité : RLS, injections SQL, XSS, CSRF.

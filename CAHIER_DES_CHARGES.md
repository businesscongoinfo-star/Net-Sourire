# NET SOURIRE — Script de création complet (A à E)
Cabinet dentaire · Pointe-Noire, République du Congo
Document de référence : analyse du site existant + cahier des charges pour reconstruction

---

## PARTIE A — Analyse du site existant

### A.1 Ce qui fonctionne bien (à conserver)
- Structure claire de la vitrine : accueil, services, équipe, galerie, avant/après, témoignages, contact.
- Deux accès distincts : **Connexion Admin** (login.html) et **Espace Patient** (patient-login.html / patient-register.html).
- Présentation des services adaptée au public : consultation, détartrage, blanchiment, extraction, orthodontie, implantologie.
- Bouton **« Prendre rendez-vous »** visible dès l'accueil.
- Responsif (meta viewport).
- Protections d'authentification sur toutes les pages admin et patient (redirect si non connecté).
- Menu admin complet (16 modules) et espace patient (RDV, ordonnances, factures, profil).

### A.2 Problèmes identifiés (prioritaires)
1. **Contenus factices** : téléphone `+242 06 00 00 00 00`, email `contact@netsourire.com`, réseaux sociaux en `#`, témoignages anonymes « — Patient ».
2. **Images répétées** : docteur1.jpg ×3 dentistes, galerie1.jpg ×3 réalisations, avant1.jpg pour avant ET après. Le visiteur voit que ce n'est pas réel.
3. **Chiffres non sourcés** : « 5000+ patients », « 10+ années » — à vérifier ou reformuler prudemment.
4. **Incohérence d'équipe** : « Dr Mavoungou » (portail patient) absent de la section Équipe (Kouassi / Mabia / Obame).
5. **Pas de tarifs / FAQ / modes de paiement**.
6. **Pas de mentions légales, confidentialité, consentement** (indispensable car données de santé).
7. **Rendez-vous** : bouton renvoie à la connexion patient, **pas de formulaire public de demande de RDV** (visiteur sans compte bloqué).
8. **Navigation** : ancre #avant fonctionne mais la section active n'est pas mise en évidence.
9. **Pas de bouton WhatsApp flottant** (très utilisé au Congo).
10. **Pas d'optimisation SEO** : pas de meta description, Open Graph, ni données structurées (LocalBusiness / Dentist).

### A.3 Diagnostic technique additionnel
- Stack actuelle : HTML/CSS/JS vanilla + Firebase 12.0.0 (CDN). Fonctionnel mais sans SSR/SEO, sans règles Firestore déployées (blocage des accès Firestore en production), et la déconnexion automatique a été corrigée côté client (tolérance), mais la sécurité reste dépendante du déploiement des règles.
- Déploiement Vercel : fonctionnel, production `https://net-sourire.vercel.app`.
- **Supabase est disponible (connecteur activé)** : migration recommandée vers une base PostgreSQL + RLS.

---

## PARTIE B — Architecture et stack recommandée

### B.1 Pile technique
| Composant | Choix |
|---|---|
| Frontend | **Next.js (App Router)** + **Tailwind CSS** |
| Backend / BDD | **Supabase** (PostgreSQL, Auth, Storage, RLS) |
| Notifications | Email (**Resend**) + SMS/WhatsApp (**lien wa.me** pour démarrage simple, API WhatsApp Business optionnel) |
| Paiement | Acompte optionnel : **Mobile Money** (prestataire local) ou carte (prestataire international) |
| Hébergement | **Vercel** (front) + **Supabase** (base, région EU/FR) |

### B.2 Rôles utilisateurs
| Rôle | Capacités |
|---|---|
| `super_admin` | Tout gérer, y compris les utilisateurs et les règles |
| `dentiste` | Voir son planning, ses patients, ses dossiers |
| `secretaire` | Gérer rendez-vous, appels, factures |
| `patient` | Prendre RDV, voir ses ordonnances, factures, messages |

---

## PARTIE C — Script de cahier des charges pour l'agent IA

> Intention : l'agent IA reconstruit le site Net Sourire selon ce cahier des charges, en respectant la stack de la Partie B et en corrigeant tous les problèmes de la Partie A.

### C.1 Objectifs
1. Reconstruire la vitrine publique avec **contenus réels et cohérents**.
2. Implémenter **un formulaire public de demande de rendez-vous** (sans compte requis).
3. Refondre l'espace patient sur Supabase (auth + RLS).
4. Refondre l'espace admin avec rôles **super_admin / dentiste / secretaire**.
5. Ajouter **SEO, mentions légales, FAQ, tarifs, bouton WhatsApp flottant**.
6. Déployer sur **Vercel** et vérifier que tout fonctionne.

### C.2 Référentiel de données (Supabase / PostgreSQL)
Tables minimales :
- `users` : id, email, password_hash, role (super_admin|dentiste|secretaire|patient), display_name, phone, created_at, updated_at, last_login_at.
- `patients` : id, user_id (nullable), nom, prenom, telephone, email, date_naissance, sexe, adresse, ville, groupe_sanguin, allergies, antecedents, observations, photo_url, created_at, updated_at.
- `dentistes` : id, user_id, nom, prenom, specialite, photo_url, telephone, email, actif, created_at.
- `rendez_vous` : id, patient_id, dentiste_id, secretaire_id, date, heure, type_consultation, statut (En attente|Accepté|Reporté|Refusé|Annulé|Terminé), motif, observation, created_at, updated_at.
- `ordonnances` : id, patient_id, dentiste_id, date, diagnostic, prescription, conseils, created_at.
- `factures` : id, patient_id, rendez_vous_id, numero, montant, devise (FCFA), mode_paiement, statut (En attente|Payée|Impayée), date, description, created_at.
- `publications` : id, titre, categorie, description, image_url, date_publication, actif.
- `messages` : id, patient_id, auteur_id, contenu, lu, created_at (messagerie patient ↔ cabinet).
- `settings` : clé/valeur (nom cabinet, coordonnées, horaires, devise, etc.).
- `demandes_rdv` : id, nom, telephone, email, date_souhaite, motif, statut, created_at (formulaire public).

### C.3 Règles de sécurité (RLS — Row Level Security)
- `patients` : le patient peut **lire/écrire son propre profil** ; admin/dentiste/secretaire selon le besoin.
- `rendez_vous`, `ordonnances`, `factures`, `messages` : le patient lit **ses propres documents** (filtrage par patient_id) ; writes = role administrateur.
- `publications`, `settings` : lecture publique ; écriture = super_admin.
- `users` : écriture = super_admin ; lecture personnelle + admin.
- **Aucune donnée de santé n'est exposée publiquement.**

### C.4 Pages et routes (App Router)
**Vitrine (publique)**
- `/` Accueil (hero, services, équipe, galerie, avant/après, témoignages, contact, appel à l'action)
- `/services` Détail des services + **tarifs**
- `/equipe` Équipe (cohérente avec le portail : inclure Dr Mavoungou ou supprimer la mention)
- `/galerie` Galerie (images distinctes, publication dynamique)
- `/faq` FAQ (prise de RDV, tarifs, horaires, paiement)
- `/rendez-vous` **Formulaire public de demande de rendez-vous**
- `/mentions-legales` Mentions légales + politique de confidentialité + consentement

**Espace patient**
- `/patient/login`, `/patient/register`
- `/patient` Tableau de bord (prochain RDV, stats, messages)
- `/patient/rendez-vous`, `/patient/ordonnances`, `/patient/factures`, `/patient/profil`

**Espace admin**
- `/admin/login`
- `/admin` Tableau de bord (stats selon le rôle)
- `/admin/patients`, `/admin/rendez-vous`, `/admin/ordonnances`, `/admin/factures`
- `/admin/caisse`, `/admin/rapports`
- `/admin/publications`, `/admin/parametres`
- `/admin/utilisateurs` (super_admin)
- `/admin/odontogramme`

### C.5 Contenus à remplacer (données réelles — fournir par le cabinet)
- **Coordonnées réelles** : téléphone, WhatsApp, email, adresse (Pointe-Noire).
- **Témoignages** : noms/prénoms (ou initiales) + photos autorisation, ou reformuler honnêtement.
- **Chiffres** : ne garder « 5000+ patients » / « 10+ années » **que s'ils sont vérifiés**, sinon reformuler sans chiffre précis.
- **Équipe** : aligner la section Équipe avec le portail patient (Dr Mavoungou) ou corriger le portail.
- **Tarifs** : liste des prestations avec tarifs FCFA.
- **FAQ** : horaires, prise de RDV, tarifs, paiement, urgences.

### C.6 Images
- **Images distinctes et réelles** : 3 dentistes distincts, 3 réalisations distinctes, avant/après distincts (3 paires).
- Optimisation : WebP/AVIF, `width`/`height`, `loading="lazy"`, `alt` descriptif.
- Utiliser **Supabase Storage** pour les photos (upload admin + URLs signées/publiques).
- Si aucune photo réelle : générer des images **distinctes et cohérentes** (pas de doublons), jamais de placeholder identique.

### C.7 Fonctionnalités UX/UI
- **Bouton WhatsApp flottant** (lien wa.me + numéro réel) visible sur toutes les pages vitrine.
- **Navigation active** : mettre en évidence la section active (scroll spy) dans la barre de navigation.
- **Formulaire public de RDV** : nom, téléphone, email, date souhaitée, motif → création dans `demandes_rdv` + confirmation visible + notification cabinet (email/WhatsApp).
- **Loader** de chargement global sur la vitrine.
- **Responsif** et tests sur mobile/desktop.

### C.8 SEO
- `<title>`, `<meta description>`, Open Graph (`og:title`, `og:description`, `og:image`), Twitter Card.
- **Données structurées JSON-LD** : type `Dentist` + `LocalBusiness` avec adresse, téléphone, horaires, géolocalisation.
- `sitemap.xml` + `robots.txt`.
- Contenu texte réel (services, FAQ, équipe) pour l'indexation.

### C.9 Légal / confidentialité
- Page **Mentions légales** (RC/identifiant, hébergeur, CNDP si applicable).
- **Politique de confidentialité** : données collectées, finalité, durée de conservation, droits (accès, rectification, suppression).
- **Consentement** clair avant la création de compte / la soumission de données de santé.
- Mention que les données de santé sont stockées de manière sécurisée (Supabase RLS).

### C.10 Stack technique détaillée (implémentation)
- **Next.js** App Router, TypeScript, Tailwind CSS.
- **Supabase JS client** (`@supabase/supabase-js`) avec `supabase-admin` côté serveur pour les opérations privilégiées.
- **Auth** : Supabase Auth (email/password) ; sessions persistées ; **pas de déconnexion automatique** (l'agent doit garantir la stabilité de la session).
- **Protection** : route protection côté serveur (middleware) + RLS.
- **Création de compte patient** : fonctionnelle et normalisée (validation, erreurs explicites).
- **Notifications** : Resend (email) + wa.me (lien).
- **Paiement** : intégration optionnelle Mobile Money (skipper si pas de prestataire — afficher « Paiement sur place / en cabinet »).

### C.11 Critères d'acceptation (Definition of Done)
1. La vitrine s'affiche sans contenu factice ni image doublée.
2. Le formulaire public de RDV fonctionne (soumission + confirmation + enregistrement).
3. La connexion admin/patient **ne se déconnecte pas automatiquement**.
4. La création de compte patient fonctionne.
5. Les rôles (super_admin/dentiste/secretaire/patient) sécurisent les accès (RLS activées).
6. Tous les boutons de l'admin fonctionnent (aucun vide).
7. SEO : metas, OG, JSON-LD présents ; sitemap + robots.
8. Mentions légales + confidentialité + consentement présents.
9. Bouton WhatsApp flottant visible.
10. Déploiement Vercel : `READY/PROMOTED`, site accessible.
11. Tests : syntaxe, chargement des pages, redirections de protection, formulaire RDV.

---

## PARTIE D — Plan d'implémentation par phases

### Phase 0 — Préparation
- Créer le projet Next.js + Tailwind.
- Créer le projet Supabase : base PostgreSQL, Auth, Storage.
- Créer les tables (C.2) + les politiques RLS (C.3).
- Configurer les variables d'environnement (URL Supabase, clés, Resend).

### Phase 1 — Vitrine publique
- Pages : accueil, services, équipe, galerie, FAQ, mentions légales, formulaire RDV.
- Contenus réels (coordonnées, tarifs, FAQ, témoignages, équipe cohérente).
- Images distinctes (Supabase Storage ou assets optimisés).
- Bouton WhatsApp flottant + navigation active + loader.

### Phase 2 — Authentification et sécurité
- Supabase Auth (email/password) pour admin et patient.
- Middleware de protection des routes.
- RLS activées et testées.
- Vérification : **pas de déconnexion automatique**, création de compte fonctionnelle.

### Phase 3 — Espace patient
- Login/register, tableau de bord, RDV, ordonnances, factures, profil, messagerie.

### Phase 4 — Espace admin (rôles)
- Login, tableau de bord adapté au rôle.
- Patients, rendez-vous, ordonnances, factures, caisse, rapports, publications, paramètres.
- Super Admin : gestion des utilisateurs.
- Odontogramme.

### Phase 5 — Notifications, SEO, légal
- Notifications (Resend + wa.me) pour les demandes de RDV.
- SEO complet (metas, OG, JSON-LD, sitemap, robots).
- Mentions légales + confidentialité + consentement.

### Phase 6 — Tests et déploiement
- Tests de fonctionnalité (formulaire RDV, auth, rôles, boutons).
- Build et déploiement Vercel (production).
- Vérification live des pages et des redirections.

---

## PARTIE E — Critères de validation et checklist

### E.1 Checklist fonctionnelle
- [ ] Vitrine : aucun contenu factice (coordonnées, témoignages, chiffres vérifiés).
- [ ] Vitrine : images distinctes (3 dentistes, 3 réalisations, avant/après distincts).
- [ ] Vitrine : tarifs + FAQ + horaires présents.
- [ ] Bouton WhatsApp flottant fonctionnel (lien wa.me).
- [ ] Navigation : section active mise en évidence.
- [ ] Formulaire public de RDV : fonctionne (test de soumission).
- [ ] Connexion admin : **pas de déconnexion automatique** (test de session stable).
- [ ] Connexion patient : **pas de déconnexion automatique**.
- [ ] Création de compte patient : fonctionne.
- [ ] Espace patient : RDV, ordonnances, factures, profil accessibles.
- [ ] Admin : tous les boutons/modules fonctionnent.
- [ ] Rôles : super_admin / dentiste / secretaire / patient respectés.

### E.2 Checklist technique
- [ ] Next.js build OK (pas d'erreur de build).
- [ ] Tailwind : responsive (mobile + desktop).
- [ ] Supabase : tables + RLS activées et testées.
- [ ] Auth : sessions persistées, pas de déconnexion en boucle.
- [ ] SEO : metas, OG, JSON-LD, sitemap.xml, robots.txt.
- [ ] Mentions légales + confidentialité + consentement publiés.
- [ ] Déploiement Vercel : READY/PROMOTED, alias production actif.
- [ ] Images : formats optimisés, `alt` présents.

### E.3 Signaux de réussite
- Le site est **prêt à être mis en ligne** : contenus réels, juridiquement conforme, fonctionnel.
- L'admin et les patients peuvent accéder à leurs espaces **sans déconnexion automatique**.
- Les demandes de RDV publiques sont capturées et notifiées au cabinet.
- Le site est **référencé** (SEO de base) et **accessible** sur la production Vercel.

---

## NOTE — Décisions de l'utilisateur (à confirmer)
1. **Contenus réels** : coordonnées, tarifs, témoignages, chiffres — fournir par le cabinet.
2. **Images réelles** : les fournir, ou autoriser des images générées distinctes.
3. **Paiement** : Mobile Money (prestataire) ou paiement sur place (phase 1).
4. **Migration** : reconstruire intégralement sur Next.js + Supabase (recommandé), ou conserver la stack actuelle en corrigeant les problèmes (option minimale).

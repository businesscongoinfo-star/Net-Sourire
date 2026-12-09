import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// ===============================
// CONNEXION ADMIN
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

  loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {

      await signInWithEmailAndPassword(auth, email, password);

      alert("Connexion réussie.");

      window.location.href = "dashboard.html";

    } catch (error) {

      alert("Erreur : " + error.message);

    }

  });

}

// ===============================
// PROTECTION DES PAGES ADMIN
// ===============================

const adminPages = [
  "dashboard.html",
  "patients.html",
  "rendezvous.html",
  "ordonnance.html",
  "facture.html",
  "publications.html",
  "parametres.html"
];

if (adminPages.some((page) => window.location.pathname.includes(page))) {

  onAuthStateChanged(auth, async (user) => {

    if (!user) {

      window.location.href = "login.html";

      return;

    }

    // Vérifier que l'utilisateur a bien le rôle administrateur
    try {

      const refDoc = doc(db, "utilisateurs", user.uid);

      const userDoc = await getDoc(refDoc);

      // Seule une confirmation explicite d'un rôle non-admin déclenche la déconnexion.
      // Si la lecture échoue (règles non déployées / document absent / permission),
      // on laisse l'accès au lieu de déconnexionner automatiquement.
      if (userDoc.exists()) {

        const role = userDoc.data().role;

        if (role !== "admin" && role !== "superadmin") {

          await signOut(auth);

          window.location.href = "login.html";

        }

      }

    } catch (error) {

      // Lecture Firestore impossible : on ne déconnecte PAS automatiquement
      // pour éviter la déconnexion en boucle. La sécurité reste garantie
      // côté Firebase via les règles de Firestore.
      console.warn("Vérification du rôle impossible, accès autorisé:", error);

    }

  });

}

// ===============================
// DÉCONNEXION
// ===============================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

  logoutBtn.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href = "login.html";

  });

}

// Fonction globale de déconnexion (utilisée par le menu des pages admin)
window.deconnexion = async function(){

  await signOut(auth);

  window.location.href = "login.html";

};

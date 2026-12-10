'use client';

import { useEffect, useState } from 'react';

const CONSENT_KEY = 'net-sourire-cookie-consent';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (!stored) {
        // léger délai pour ne pas interrompre l'arrivée
        const timer = setTimeout(() => setShow(true), 800);
        return () => clearTimeout(timer);
      }
    } catch {
      setShow(true);
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'refused') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label="Consentement aux cookies"
      aria-live="polite"
      className="fixed bottom-6 left-6 z-50 max-w-md rounded-2xl bg-white p-5 shadow-xl ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700"
    >
      <h2 className="text-sm font-bold text-gray-900 dark:text-white">
        Consentement aux cookies
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
        Nous utilisons des cookies pour améliorer votre navigation et analyser notre trafic.
        Vous pouvez accepter ou refuser.
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="flex-1 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Accepter tout
        </button>
        <button
          type="button"
          onClick={() => handleChoice('refused')}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Refuser tout
        </button>
      </div>
    </div>
  );
}

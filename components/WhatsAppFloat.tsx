'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/lib/config';

export default function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const message = encodeURIComponent(
    'Bonjour, je souhaite prendre un rendez-vous au cabinet Net Sourire.'
  );
  const href = `${siteConfig.whatsapp}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter sur WhatsApp"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 text-white shadow-lg transition-all duration-300 hover:bg-green-700 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12c0 1.76.47 3.38 1.29 4.73L2 22l5.53-1.29c1.35.67 2.97 1.06 4.47 1.06 5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.84 0-3.56-.49-5.14-1.34l-.33-.19-3.16.83.83-3.12-.2-.33A8.01 8.01 0 014 12c0-3.86 3.14-7 7-7s7 3.14 7 7-3.14 7-7 7z" />
      </svg>
      <span className="hidden text-sm font-semibold sm:inline">WhatsApp</span>
    </a>
  );
}

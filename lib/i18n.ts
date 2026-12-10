// Dictionary pour l'i18n FR / EN
export type Lang = 'fr' | 'en';

export const translations = {
  fr: {
    skipToContent: 'Aller au contenu principal',
    cta: 'Prendre rendez-vous',
    contactUs: 'Contactez-nous',
    learnMore: 'En savoir plus',
    bookNow: 'Réserver',
    allRightsReserved: 'Tous droits réservés',
    whatsappMessage: 'Bonjour, je souhaite prendre un rendez-vous au cabinet Net Sourire.',
    consentTitle: 'Consentement aux cookies',
    consentText:
      'Nous utilisons des cookies pour améliorer votre navigation et analyser notre trafic. Vous pouvez accepter ou refuser.',
    acceptAll: 'Accepter tout',
    refuseAll: 'Refuser tout',
    themeLight: 'Mode clair',
    themeDark: 'Mode sombre',
    menu: 'Menu',
    close: 'Fermer',
  },
  en: {
    skipToContent: 'Skip to main content',
    cta: 'Book an appointment',
    contactUs: 'Contact us',
    learnMore: 'Learn more',
    bookNow: 'Book now',
    allRightsReserved: 'All rights reserved',
    whatsappMessage: 'Hello, I would like to book an appointment at Net Sourire dental clinic.',
    consentTitle: 'Cookie consent',
    consentText:
      'We use cookies to improve your browsing experience and analyze our traffic. You can accept or refuse.',
    acceptAll: 'Accept all',
    refuseAll: 'Refuse all',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    menu: 'Menu',
    close: 'Close',
  },
} as const;

export type TranslationKey = keyof typeof translations.fr;

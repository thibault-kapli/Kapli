const KAPLI_CONFIG = {
  site: {
    name: 'Kapli — Voyance & Guidance',
    tagline: 'Guidance spirituelle et consultations de voyance en ligne ou en cabinet',
    url: 'https://thibault-kapli.github.io/Kapli',
    email: 'contact@kapli-voyance.fr',
    phone: '+33 6 00 00 00 00',
    locale: 'fr-FR',
    language: 'fr',
  },

  services: [
    {
      id: 'consultation-30',
      name: 'Consultation 30 minutes',
      duration: 30,
      price: 50,
      currency: 'EUR',
      description:
        'Une séance idéale pour une question précise : amour, travail, famille ou orientation personnelle.',
      features: ['Tirage ou support au choix', 'Réponses claires et bienveillantes', 'En visio ou au cabinet'],
    },
    {
      id: 'consultation-45',
      name: 'Consultation 45 minutes',
      duration: 45,
      price: 70,
      currency: 'EUR',
      description:
        'Un temps plus long pour explorer en profondeur votre chemin de vie et vos énergies.',
      features: ['Analyse approfondie', 'Conseils personnalisés', 'Suivi des énergies du moment'],
    },
  ],

  booking: {
    slotIntervalMinutes: 15,
    advanceBookingDays: 60,
    minAdvanceHours: 24,
    workingDays: [1, 2, 3, 4, 5, 6],
    workingHours: { start: '10:00', end: '19:00' },
    lunchBreak: { start: '13:00', end: '14:00' },
    modes: ['visio', 'cabinet'],
  },

  seo: {
    keywords:
      'voyance, clairvoyance, consultation voyance, guidance spirituelle, tirage tarot, médium, Kapli',
    author: 'Kapli',
    ogImage: 'https://thibault-kapli.github.io/Kapli/assets/og-image.jpg',
  },

  admin: {
    storageKey: 'kapli_appointments_v1',
    settingsKey: 'kapli_settings_v1',
    sessionKey: 'kapli_admin_session',
    defaultPassword: 'kapli2026',
  },
};

if (typeof module !== 'undefined') module.exports = KAPLI_CONFIG;

/**
 * Centralized Application Configuration
 * Designed for future expansion: additional Ethiopian languages, voice I/O, and new course levels.
 */
export const APP_CONFIG = {
  brandName: 'Melvo Academy',
  brandSubtitleOm: 'Ingiliffaa Afaan Oromootiin',
  brandSubtitleEn: 'English via Afaan Oromo',
  defaultLanguage: 'om', // Oromo-first interface by default
  supportedUiLanguages: ['om', 'en'],
  defaultCourseId: 'en-a1-beginners',
  defaultLevel: 'Absolute Beginner (A1)',

  // Server-side AI Tutor endpoint (never call Gemini directly from browser JS with secrets)
  // On Vercel, /api/tutor routes to api/tutor.js.
  // If using Firebase Cloud Functions instead, set this to your Cloud Function URL.
  aiEndpoint: '/api/tutor',

  // Client-side rate limit guard (server also enforces rate limiting)
  aiMinIntervalMs: 1800,
  aiMaxMessageLength: 500,

  // Future-ready capability flags
  capabilities: {
    voiceOutputSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    voiceInputPlanned: true,
    additionalNativeLanguagesPlanned: ['am', 'ti', 'so']
  },

  storageKeys: {
    uiLanguage: 'melvo_ui_lang',
    demoSession: 'melvo_demo_session',
    demoProgress: 'melvo_demo_progress_v1',
    demoTutorHistory: 'melvo_demo_tutor_v1'
  }
};

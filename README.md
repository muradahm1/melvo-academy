# Melvo Academy — AI-Powered English Learning for Native Afaan Oromo Speakers (MVP)

**Promise:** *"Ingiliffaa Baradhu. Ofitti Amanamummaan Dubbadhu."* — Learn English step by step, understand lessons in Afaan Oromo, and practice speaking with your personal AI English tutor.

---

## 1. Key MVP Features

* **Oromo-First UI & Bilingual Toggle (`OM` / `EN`)**: Built for native Afaan Oromo speakers first, with instant switching to English in the top navigation bar.
* **Landing Page (`index.html`)**: Product overview, 3-step learning flow, A1 course preview, live interactive AI tutor tester, and instant Demo Mode entry.
* **Authentication & Demo Mode (`login.html`, `register.html`)**: Email/Password login and registration via Firebase Auth, plus one-click **Demo Mode** for immediate demonstration without configuration.
* **Student Dashboard (`dashboard.html`)**: Personalized welcome, current A1 level, real course progress bar, Today's Learning Plan, AI Tutor shortcut, recently completed lessons, and real activity stats (zero fabricated statistics).
* **Beginner Course (`courses.html`, `lesson.html`)**: *"English for Absolute Beginners — A1"* with 4 modules (20 lesson outlines). Lessons 1–3 (*English Alphabet*, *Greetings*, *Introducing Yourself*) are fully implemented with:
  * Short Video Lesson component (supports embedded URLs or an interactive captioned preview + transcript + quick check).
  * Afaan Oromo explanations & English examples with optional browser speech playback (`🔊`).
  * Vocabulary builder.
  * Interactive Quiz Engine supporting **Multiple Choice**, **Fill in the Blank**, **Sentence Translation**, and **Word Matching**.
* **AI English Tutor (`tutor.html`)**: Lesson-aware chat tutor using Gemini API on the server (`api/tutor.js` or `functions/index.js`), with transparent Guided Demo Tutor fallback when `GEMINI_API_KEY` is not yet configured.

---

## 2. Technology Stack

* **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+ Modules — no React, Vue, Next.js, or Angular).
* **Backend & Database**: Firebase Authentication, Cloud Firestore, Firebase Storage (configured), plus Vercel Serverless Functions (`api/tutor.js`) or Firebase Cloud Functions (`functions/index.js`).
* **AI**: Google Gemini API (`gemini-2.5-flash` configurable via `GEMINI_MODEL`).
* **Hosting**: Vercel.

---

## 3. Project Structure

```text
├── index.html                  # Oromo-first landing page
├── login.html                  # Sign in + Demo Mode
├── register.html               # Student registration + Demo Mode
├── dashboard.html              # Protected student dashboard
├── courses.html                # Beginner A1 course & modules
├── lesson.html                 # Interactive lesson + video + quiz
├── tutor.html                  # AI English tutor chat
├── api/tutor.js                # Vercel serverless proxy for Gemini API
├── functions/index.js          # Optional Firebase Cloud Function for Gemini API
├── css/                        # Modular design system & page styles
├── js/
│   ├── config/                 # app-config.js, firebase.js
│   ├── data/                   # i18n-data.js, course-data.js
│   ├── services/               # auth, course, progress, ai services
│   ├── components/             # navbar, footer, video-lesson, quiz-engine
│   ├── pages/                  # Page entry modules
│   └── utils/                  # i18n, storage, dom helpers
├── assets/images/logo-mark.svg
├── tests/verify-mvp.mjs        # Automated Node.js verification tests
├── firestore.rules             # Owner-isolated Firestore security rules
├── firestore.indexes.json      # Firestore composite indexes
├── FIRESTORE_SETUP.md          # Firestore collections & security guide
├── vercel.json                 # Vercel headers & serverless config
└── .env.example                # Server environment variables template
```

---

## 4. Local Development & Testing

### Serve Locally
Because the frontend uses native ES Modules (`<script type="module">`), serve the directory over HTTP rather than opening `file://` directly.

Using the included zero-dependency Node.js server (serves all pages + `/api/tutor`):
```bash
node dev-server.mjs
```
Then open `http://localhost:3000`.

Or using Vercel CLI:
```bash
npx vercel dev
```

### Run Automated Verification Tests
```bash
node tests/verify-mvp.mjs
```

---

## 5. Configuration Checklist Before Production Launch

1. **Firebase Setup**:
   * Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
   * Enable **Authentication → Email/Password**.
   * Create a **Cloud Firestore** database.
   * Copy your Web App credentials into `js/config/firebase.js` (replacing the `YOUR_...` placeholders).
   * Deploy `firestore.rules` and `firestore.indexes.json` (see [FIRESTORE_SETUP.md](./FIRESTORE_SETUP.md)).

2. **Server-Side AI Setup (Vercel)**:
   * Import this GitHub repository into [vercel.com](https://vercel.com).
   * In **Vercel Project Settings → Environment Variables**, add:
     * `GEMINI_API_KEY` = your Google AI Studio Gemini key
     * `GEMINI_MODEL` = `gemini-2.5-flash` (optional)
   * Deploy. `/api/tutor` will automatically connect to Gemini without exposing any API key in browser JavaScript.

3. **Alternative AI Backend (Firebase Cloud Functions)**:
   * If you prefer running the AI proxy on Firebase instead of Vercel, configure `functions/` (see `functions/index.js`) and update `APP_CONFIG.aiEndpoint` in `js/config/app-config.js`.

4. **Afaan Oromo Linguistic Review**:
   * All sample Afaan Oromo explanations and translations in `js/data/course-data.js` and `js/data/i18n-data.js` are tagged for native linguist review (`translationStatus: 'sample-review-needed'`). Review and mark items `'verified'` before wide public release.

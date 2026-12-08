# Cloud Firestore Setup Guide — Melvo Academy

This document describes the Firestore data architecture, ownership model, security rules, and composite indexes used in the Melvo Academy MVP.

## 1. Collections Architecture

### Public Course Content (Read-Only for Students)
* **`courses/{courseId}`**
  * Fields: `id`, `level` (`"A1"`), `nativeLanguage` (`"om"`), `targetLanguage` (`"en"`), `title` (`{ om, en }`), `description` (`{ om, en }`), `translationStatus`, `modules` (or referenced via `modules/`).
* **`modules/{moduleId}`**
  * Fields: `courseId`, `order`, `title` (`{ om, en }`), `description` (`{ om, en }`).
* **`lessons/{lessonId}`**
  * Fields: `courseId`, `moduleId`, `order`, `status` (`"available" | "upcoming"`), `title` (`{ om, en }`), `objective` (`{ om, en }`), `translationStatus`, `video`, `explanationOm`, `explanationEn`, `examples`, `vocabulary`, `quiz`.

> Public course collections are read-only in `firestore.rules` (`allow read: if true; allow write: if false;`) and should only be seeded/updated using the Firebase Admin SDK or Firebase Console.

### Private Student Collections (Strictly Owner-Isolated)
Every student-specific document contains `userId` (matching `request.auth.uid`), enforced by `firestore.rules`.

* **`users/{userId}`**
  * Fields: `uid`, `displayName`, `email`, `nativeLanguage` (`"om"`), `targetLanguage` (`"en"`), `level` (`"Absolute Beginner (A1)"`), `createdAt`, `updatedAt`.
* **`lessonProgress/{userId}_{lessonId}`**
  * Fields: `userId`, `courseId`, `lessonId`, `completed` (boolean), `completedAt`, `updatedAt`.
* **`quizAttempts/{attemptId}`**
  * Fields: `userId`, `courseId`, `lessonId`, `totalQuestions` (number), `correctCount` (number), `createdAt`.
* **`learningActivities/{activityId}`**
  * Fields: `userId`, `type` (`"lesson_completed" | "quiz_submitted" | "tutor_practiced"`), `lessonId`, `labelOm`, `labelEn`, `createdAt`.
* **`tutorConversations/{userId}_{lessonId}`**
  * Fields: `userId`, `lessonId`, `updatedAt`.
* **`tutorMessages/{messageId}`**
  * Fields: `userId`, `conversationId`, `lessonId`, `role` (`"user" | "assistant"`), `content` (max 4,000 chars), `mode` (`"gemini-live" | "demo-fallback"`), `createdAt`.

## 2. Security Rules Deployment

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Authenticate and select project:
   ```bash
   firebase login
   firebase use <your-firebase-project-id>
   ```
3. Deploy rules and composite indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```

## 3. Secrets Policy

* **NEVER** store `GEMINI_API_KEY` or any private server credentials in Firestore documents or frontend JavaScript.
* Store `GEMINI_API_KEY` exclusively in Vercel Environment Variables (`api/tutor.js`) or Firebase Cloud Functions Secrets (`functions/index.js`).

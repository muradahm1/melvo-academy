/**
 * Firebase Cloud Functions (Gen 2) Alternative for Secure Server-Side AI Tutor
 *
 * Deploy with:
 *   firebase functions:secrets:set GEMINI_API_KEY
 *   firebase deploy --only functions
 *
 * Then set APP_CONFIG.aiEndpoint in js/config/app-config.js to your deployed Function URL.
 */

const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
const rateBuckets = new Map();

function isRateLimited(uidOrIp) {
  const now = Date.now();
  const entry = rateBuckets.get(uidOrIp);
  if (!entry || now - entry.start > 60000) {
    rateBuckets.set(uidOrIp, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

exports.tutorChat = onRequest(
  { cors: true, secrets: [GEMINI_API_KEY], maxInstances: 10 },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    let userId = req.ip || 'anonymous';
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      try {
        const decoded = await admin.auth().verifyIdToken(authHeader.slice(7));
        userId = decoded.uid;
      } catch {
        return res.status(401).json({ error: 'Invalid Firebase auth token' });
      }
    }

    if (isRateLimited(userId)) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
    }

    const message = String(req.body?.message || '').trim();
    if (!message || message.length > 500) {
      return res.status(400).json({ error: 'Message must be 1–500 characters.' });
    }

    const apiKey = GEMINI_API_KEY.value();
    if (!apiKey) {
      return res.status(200).json({ configured: false, reply: null });
    }

    const lessonTitle = req.body?.lessonContext?.titleEn || 'Beginner English (A1)';
    const systemPrompt =
      `You are Melvo, a patient AI English tutor for native Afaan Oromo absolute beginners (A1). ` +
      `Current lesson: ${lessonTitle}. Use simple English, correct mistakes gently, add brief Afaan Oromo support when helpful, and ask one simple practice question.`;

    const safeHistory = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content || '').slice(0, 800) }]
        }))
      : [];

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [...safeHistory, { role: 'user', parts: [{ text: message }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 320 }
      })
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Gemini API request failed.' });
    }

    const payload = await response.json();
    const reply = payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return res.status(200).json({ configured: true, reply });
  }
);

/**
 * Vercel Serverless Function: Secure AI English Tutor Proxy (/api/tutor)
 *
 * Security:
 * - Reads GEMINI_API_KEY strictly from server environment variables.
 * - Validates and bounds user message and history payloads.
 * - Applies per-IP rate limiting to protect quota.
 * - Returns { configured: false } cleanly when GEMINI_API_KEY is not yet set.
 */

const RATE_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const rateBuckets = new Map();

function isRateLimited(clientKey) {
  const now = Date.now();
  const entry = rateBuckets.get(clientKey);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    rateBuckets.set(clientKey, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

function buildSystemInstruction(lessonContext) {
  const lessonTitle = lessonContext?.titleEn || 'Beginner English (A1)';
  const lessonObjective = lessonContext?.objectiveEn || 'Practice simple beginner English sentences.';

  return [
    'You are Melvo, a patient, encouraging AI English tutor for native Afaan Oromo speakers who are absolute beginners (CEFR A1).',
    `Current lesson: "${lessonTitle}". Objective: "${lessonObjective}".`,
    'TEACHING RULES:',
    '1. Communicate in very simple, clear A1 English.',
    '2. Explain mistakes gently and never shame the student.',
    '3. Keep explanations short (2–4 short lines) and give the corrected sentence clearly.',
    '4. When helpful or when the student asks in Afaan Oromo, add a brief, clear Afaan Oromo support note (clearly helpful, simple wording).',
    '5. Use everyday Ethiopian / real-life examples when natural.',
    '6. Always end with one friendly, beginner-level practice question or prompt asking the student to write their own short English sentence.'
  ].join('\n');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute before sending more messages.'
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      configured: false,
      reply: null
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const message = String(body.message || '').trim();
  if (!message || message.length > 500) {
    return res.status(400).json({ error: 'Message must be between 1 and 500 characters.' });
  }

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .slice(-8)
        .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string')
        .map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.content.slice(0, 800) }]
        }))
    : [];

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemInstruction(body.lessonContext) }]
        },
        contents: [
          ...safeHistory,
          { role: 'user', parts: [{ text: message }] }
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 320
        }
      })
    });

    if (!geminiRes.ok) {
      return res.status(502).json({ error: 'AI service temporarily unavailable.' });
    }

    const data = await geminiRes.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: 'Empty AI response.' });
    }

    return res.status(200).json({
      configured: true,
      reply
    });
  } catch {
    return res.status(500).json({ error: 'Failed to contact AI tutor service.' });
  }
};

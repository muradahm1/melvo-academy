import { APP_CONFIG } from '../config/app-config.js';
import { getFirebaseServices } from '../config/firebase.js';
import { getFirebaseIdToken } from './auth.service.js';
import { readJson, writeJson } from '../utils/storage.js';

let lastRequestTimestamp = 0;

/**
 * Loads conversation history for the current student & lesson context.
 */
export async function loadTutorHistory(user, lessonId = 'm1-l3') {
  if (!user) return [];

  if (user.isDemo || !(await getFirebaseServices())) {
    const all = readJson(APP_CONFIG.storageKeys.demoTutorHistory, {});
    const userStore = all[user.uid] || {};
    return userStore[lessonId] || [];
  }

  const fb = await getFirebaseServices();
  const { collection, query, where, orderBy, limit, getDocs } = fb.firestoreApi;
  const conversationId = `${user.uid}_${lessonId}`;

  try {
    const snap = await getDocs(
      query(
        collection(fb.db, 'tutorMessages'),
        where('userId', '==', user.uid),
        where('conversationId', '==', conversationId),
        orderBy('createdAt', 'asc'),
        limit(40)
      )
    );
    return snap.docs.map((d) => ({
      id: d.id,
      role: d.data().role,
      content: d.data().content,
      mode: d.data().mode || 'gemini-live',
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate().toISOString() : new Date().toISOString()
    }));
  } catch {
    const all = readJson(APP_CONFIG.storageKeys.demoTutorHistory, {});
    return all[user.uid]?.[lessonId] || [];
  }
}

export async function clearTutorHistory(user, lessonId = 'm1-l3') {
  if (!user) return;
  const all = readJson(APP_CONFIG.storageKeys.demoTutorHistory, {});
  if (all[user.uid]) {
    delete all[user.uid][lessonId];
    writeJson(APP_CONFIG.storageKeys.demoTutorHistory, all);
  }

  const fb = await getFirebaseServices();
  if (!user.isDemo && fb) {
    const { collection, query, where, getDocs, deleteDoc } = fb.firestoreApi;
    const conversationId = `${user.uid}_${lessonId}`;
    try {
      const snap = await getDocs(
        query(
          collection(fb.db, 'tutorMessages'),
          where('userId', '==', user.uid),
          where('conversationId', '==', conversationId)
        )
      );
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      // Ignore delete failures if offline
    }
  }
}

async function persistMessage(user, lessonId, message) {
  if (!user) return;

  const all = readJson(APP_CONFIG.storageKeys.demoTutorHistory, {});
  if (!all[user.uid]) all[user.uid] = {};
  if (!all[user.uid][lessonId]) all[user.uid][lessonId] = [];
  all[user.uid][lessonId].push(message);
  all[user.uid][lessonId] = all[user.uid][lessonId].slice(-40);
  writeJson(APP_CONFIG.storageKeys.demoTutorHistory, all);

  const fb = await getFirebaseServices();
  if (!user.isDemo && fb) {
    const { doc, setDoc, addDoc, collection, serverTimestamp } = fb.firestoreApi;
    const conversationId = `${user.uid}_${lessonId}`;
    try {
      await setDoc(
        doc(fb.db, 'tutorConversations', conversationId),
        {
          userId: user.uid,
          lessonId,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
      await addDoc(collection(fb.db, 'tutorMessages'), {
        userId: user.uid,
        conversationId,
        lessonId,
        role: message.role,
        content: message.content,
        mode: message.mode || 'gemini-live',
        createdAt: serverTimestamp()
      });
    } catch {
      // Local fallback already saved
    }
  }
}

/**
 * Sends a student message to the secure server-side AI endpoint (/api/tutor).
 * Falls back transparently to Guided Demo Tutor when server AI is not configured.
 */
export async function sendTutorMessage({ user, lesson, history = [], text }) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    throw new Error('Please write a message first.');
  }
  if (cleanText.length > APP_CONFIG.aiMaxMessageLength) {
    throw new Error(`Message is too long (max ${APP_CONFIG.aiMaxMessageLength} characters).`);
  }

  const now = Date.now();
  if (now - lastRequestTimestamp < APP_CONFIG.aiMinIntervalMs) {
    throw new Error('Please wait a second before sending another message.');
  }
  lastRequestTimestamp = now;

  const lessonId = lesson?.id || 'm1-l3';
  const studentMsg = {
    role: 'user',
    content: cleanText,
    createdAt: new Date().toISOString()
  };
  await persistMessage(user, lessonId, studentMsg);

  let aiReplyText = '';
  let mode = 'demo-fallback';

  try {
    const token = user && !user.isDemo ? await getFirebaseIdToken() : null;
    const response = await fetch(APP_CONFIG.aiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        message: cleanText,
        lessonContext: lesson
          ? {
              id: lesson.id,
              titleEn: lesson.title?.en || '',
              titleOm: lesson.title?.om || '',
              objectiveEn: lesson.objective?.en || ''
            }
          : null,
        history: history.slice(-8).map((m) => ({
          role: m.role,
          content: m.content
        }))
      })
    });

    if (response.ok) {
      const payload = await response.json();
      if (payload && payload.reply && payload.configured !== false) {
        aiReplyText = payload.reply;
        mode = 'gemini-live';
      }
    }
  } catch {
    // Endpoint unreachable (e.g., static local preview without API server) -> use guided fallback
  }

  if (!aiReplyText) {
    aiReplyText = generateGuidedDemoReply(cleanText, lesson);
    mode = 'demo-fallback';
  }

  const assistantMsg = {
    role: 'assistant',
    content: aiReplyText,
    mode,
    createdAt: new Date().toISOString()
  };
  await persistMessage(user, lessonId, assistantMsg);

  return {
    studentMsg,
    assistantMsg,
    mode
  };
}

/**
 * Deterministic, patient A1 beginner tutor fallback for local/unconfigured demos.
 * Clearly labeled in the UI as Demo Guided Tutor so AI capability is never fabricated.
 */
export function generateGuidedDemoReply(input, lesson = null) {
  const raw = String(input || '').trim();
  const lower = raw.toLowerCase();

  // Specific classic A1 mistake check: "I from Ethiopia" / "I student"
  if (/\bi\s+from\b/i.test(raw) || /\bi\s+be\s+from\b/i.test(raw)) {
    return (
      "Good try! Your sentence is very close.\n\n" +
      "Correct sentence: \"I am from Ethiopia.\"\n" +
      "Why: In English, we always use \"am\" after \"I\".\n" +
      "(Afaan Oromo: Ingiliffa keessatti \"I\" yeroo hunda \"am\" waliin deema: \"I am from Ethiopia.\")\n\n" +
      "Let's practice again! Where are you from? Write the full sentence."
    );
  }

  if (/\bi\s+(a\s+)?student\b/i.test(raw) && !/\bi\s+am\b|\bi'm\b/i.test(raw)) {
    return (
      "Almost! Remember to add \"am\" after \"I\".\n\n" +
      "Correct sentence: \"I am a student.\"\n" +
      "(Afaan Oromo: \"Ani barataadha\" jechuuf \"I am a student.\" jedhi.)\n\n" +
      "Now try introducing your name in English!"
    );
  }

  if (/\bmy name\b/i.test(raw) && !/\bis\b/i.test(raw)) {
    return (
      "Nice try! You just need the word \"is\" after \"My name\".\n\n" +
      "Correct sentence: \"My name is [Your Name].\"\n" +
      "(Afaan Oromo: \"Maqaan koo ... dha\" -> \"My name is ...\")\n\n" +
      "Try writing it again with \"is\"!"
    );
  }

  if (lower.includes('oromo') || lower.includes('hiiki') || lower.includes('jechuun') || lower.includes('akkam') || lower.includes('maali')) {
    return (
      "Deeggarsa Afaan Oromoo:\n" +
      "• \"I am from Ethiopia.\" = Ani Itoophiyaa irraayi.\n" +
      "• \"My name is ...\" = Maqaan koo ... dha.\n" +
      "• \"Good morning!\" = Akkam bulte!\n\n" +
      "Amma hima gabaabaa tokko Ingiliffaan barreessii yaali: \"Hello, my name is ...\""
    );
  }

  if (/\bi am from\b|\bi'm from\b/i.test(raw)) {
    return (
      "Excellent! Your sentence is completely correct: \"" + raw + "\"\n" +
      "(Baay'ee gaarii! Himni kee sirriidha.)\n\n" +
      "Now let's try the next step: tell me your name using \"My name is ...\"."
    );
  }

  if (/\bmy name is\b/i.test(raw)) {
    return (
      "Wonderful job! \"" + raw + "\" is clear and natural English.\n" +
      "(Baay'ee gaarii!)\n\n" +
      "Now ask me a greeting question, such as: \"How are you?\""
    );
  }

  if (/\b(hello|hi|good morning|good afternoon|how are you)\b/i.test(raw)) {
    return (
      "Hello! I am fine, thank you! Great job greeting in English.\n" +
      "(Akkam! Ani nagaadha, galatoomi!)\n\n" +
      "Can you tell me where you are from? Try: \"I am from Ethiopia.\""
    );
  }

  const lessonHint = lesson?.title?.en
    ? `We are practicing "${lesson.title.en}".`
    : 'We are practicing Beginner English (A1).';

  return (
    `Thank you for trying! ${lessonHint}\n\n` +
    "Try writing one short sentence like:\n" +
    "• \"Good morning!\"\n" +
    "• \"My name is Bona.\"\n" +
    "• \"I am from Ethiopia.\"\n\n" +
    "(Yoo Afaan Oromoon ibsa barbaadde \"Afaan Oromoon naaf ibsi\" jedhi.)"
  );
}

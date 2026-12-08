import { APP_CONFIG } from '../config/app-config.js';
import { getFirebaseServices } from '../config/firebase.js';
import { readJson, writeJson } from '../utils/storage.js';
import { getAllLessonsFlat, getAvailableLessons } from './course.service.js';

function emptyProgressStore() {
  return {
    lessonProgress: {}, // { [lessonId]: { lessonId, completed: true, completedAt, updatedAt } }
    quizAttempts: [],   // [{ lessonId, totalQuestions, correctCount, createdAt }]
    learningActivities: [] // [{ type, lessonId, labelOm, labelEn, createdAt }]
  };
}

function readDemoProgress(uid) {
  const all = readJson(APP_CONFIG.storageKeys.demoProgress, {});
  return all[uid] || emptyProgressStore();
}

function writeDemoProgress(uid, data) {
  const all = readJson(APP_CONFIG.storageKeys.demoProgress, {});
  all[uid] = data;
  writeJson(APP_CONFIG.storageKeys.demoProgress, all);
}

/**
 * Fetches actual student progress from Firestore (or Demo localStorage) and derives summary stats.
 * Zero fake statistics are ever generated.
 */
export async function getStudentProgress(user) {
  if (!user) return computeSummary(emptyProgressStore());

  if (user.isDemo) {
    return computeSummary(readDemoProgress(user.uid));
  }

  const fb = await getFirebaseServices();
  if (!fb) {
    return computeSummary(readDemoProgress(user.uid));
  }

  const { collection, query, where, orderBy, limit, getDocs } = fb.firestoreApi;

  try {
    const [progressSnap, quizSnap, activitySnap] = await Promise.all([
      getDocs(query(collection(fb.db, 'lessonProgress'), where('userId', '==', user.uid))),
      getDocs(query(collection(fb.db, 'quizAttempts'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(fb.db, 'learningActivities'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'), limit(20)))
    ]);

    const lessonProgress = {};
    progressSnap.forEach((d) => {
      const data = d.data();
      if (data.lessonId) {
        lessonProgress[data.lessonId] = {
          lessonId: data.lessonId,
          completed: Boolean(data.completed),
          completedAt: toIso(data.completedAt),
          updatedAt: toIso(data.updatedAt)
        };
      }
    });

    const quizAttempts = quizSnap.docs.map((d) => {
      const data = d.data();
      return {
        lessonId: data.lessonId,
        totalQuestions: Number(data.totalQuestions || 0),
        correctCount: Number(data.correctCount || 0),
        createdAt: toIso(data.createdAt)
      };
    });

    const learningActivities = activitySnap.docs.map((d) => {
      const data = d.data();
      return {
        type: data.type,
        lessonId: data.lessonId || '',
        labelOm: data.labelOm || '',
        labelEn: data.labelEn || '',
        createdAt: toIso(data.createdAt)
      };
    });

    return computeSummary({ lessonProgress, quizAttempts, learningActivities });
  } catch {
    return computeSummary(readDemoProgress(user.uid));
  }
}

export async function markLessonComplete(user, lesson) {
  if (!user || !lesson) return null;
  const now = new Date().toISOString();

  const activity = {
    type: 'lesson_completed',
    lessonId: lesson.id,
    labelOm: `Barnoota xumure: ${lesson.title.om}`,
    labelEn: `Completed lesson: ${lesson.title.en}`,
    createdAt: now
  };

  if (user.isDemo || !(await getFirebaseServices())) {
    const store = readDemoProgress(user.uid);
    store.lessonProgress[lesson.id] = {
      lessonId: lesson.id,
      completed: true,
      completedAt: store.lessonProgress[lesson.id]?.completedAt || now,
      updatedAt: now
    };
    store.learningActivities.unshift(activity);
    store.learningActivities = store.learningActivities.slice(0, 25);
    writeDemoProgress(user.uid, store);
    return computeSummary(store);
  }

  const fb = await getFirebaseServices();
  const { doc, setDoc, addDoc, collection, serverTimestamp } = fb.firestoreApi;
  const progressDocId = `${user.uid}_${lesson.id}`;

  await setDoc(
    doc(fb.db, 'lessonProgress', progressDocId),
    {
      userId: user.uid,
      courseId: APP_CONFIG.defaultCourseId,
      lessonId: lesson.id,
      completed: true,
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  await addDoc(collection(fb.db, 'learningActivities'), {
    userId: user.uid,
    ...activity,
    createdAt: serverTimestamp()
  });

  return getStudentProgress(user);
}

export async function recordQuizAttempt(user, lesson, { totalQuestions, correctCount }) {
  if (!user || !lesson) return null;
  const now = new Date().toISOString();
  const attempt = {
    lessonId: lesson.id,
    totalQuestions: Number(totalQuestions),
    correctCount: Number(correctCount),
    createdAt: now
  };
  const activity = {
    type: 'quiz_submitted',
    lessonId: lesson.id,
    labelOm: `Shaakala ${lesson.title.om}: ${correctCount}/${totalQuestions} sirrii`,
    labelEn: `Quiz ${lesson.title.en}: ${correctCount}/${totalQuestions} correct`,
    createdAt: now
  };

  if (user.isDemo || !(await getFirebaseServices())) {
    const store = readDemoProgress(user.uid);
    store.quizAttempts.unshift(attempt);
    store.learningActivities.unshift(activity);
    store.learningActivities = store.learningActivities.slice(0, 25);
    writeDemoProgress(user.uid, store);
    return computeSummary(store);
  }

  const fb = await getFirebaseServices();
  const { addDoc, collection, serverTimestamp } = fb.firestoreApi;

  await addDoc(collection(fb.db, 'quizAttempts'), {
    userId: user.uid,
    courseId: APP_CONFIG.defaultCourseId,
    lessonId: lesson.id,
    totalQuestions: Number(totalQuestions),
    correctCount: Number(correctCount),
    createdAt: serverTimestamp()
  });

  await addDoc(collection(fb.db, 'learningActivities'), {
    userId: user.uid,
    ...activity,
    createdAt: serverTimestamp()
  });

  return getStudentProgress(user);
}

export async function recordTutorActivity(user, lessonId = '') {
  if (!user) return;
  const now = new Date().toISOString();
  const activity = {
    type: 'tutor_practiced',
    lessonId,
    labelOm: 'Barsiisaa AI waliin Ingiliffaa shaakale',
    labelEn: 'Practiced English with AI Tutor',
    createdAt: now
  };

  if (user.isDemo || !(await getFirebaseServices())) {
    const store = readDemoProgress(user.uid);
    const last = store.learningActivities[0];
    // Avoid spamming duplicate tutor activity within 2 minutes
    if (!last || last.type !== 'tutor_practiced' || Date.now() - new Date(last.createdAt).getTime() > 120000) {
      store.learningActivities.unshift(activity);
      store.learningActivities = store.learningActivities.slice(0, 25);
      writeDemoProgress(user.uid, store);
    }
    return;
  }

  const fb = await getFirebaseServices();
  const { addDoc, collection, serverTimestamp } = fb.firestoreApi;
  await addDoc(collection(fb.db, 'learningActivities'), {
    userId: user.uid,
    ...activity,
    createdAt: serverTimestamp()
  });
}

export function computeSummary(store) {
  const allLessons = getAllLessonsFlat();
  const availableLessons = getAvailableLessons();
  const completedIds = Object.values(store.lessonProgress || {})
    .filter((entry) => entry.completed)
    .map((entry) => entry.lessonId);

  const completedSet = new Set(completedIds);
  const completedAvailableCount = availableLessons.filter((l) => completedSet.has(l.id)).length;
  const coursePercent = allLessons.length
    ? Math.round((completedIds.length / allLessons.length) * 100)
    : 0;
  const availablePercent = availableLessons.length
    ? Math.round((completedAvailableCount / availableLessons.length) * 100)
    : 0;

  const quizAttempts = store.quizAttempts || [];
  const totalQuizQuestions = quizAttempts.reduce((sum, q) => sum + Number(q.totalQuestions || 0), 0);
  const totalCorrectAnswers = quizAttempts.reduce((sum, q) => sum + Number(q.correctCount || 0), 0);
  const accuracyPercent = totalQuizQuestions > 0
    ? Math.round((totalCorrectAnswers / totalQuizQuestions) * 100)
    : null;

  const recentlyCompleted = Object.values(store.lessonProgress || {})
    .filter((entry) => entry.completed)
    .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0));

  return {
    lessonProgress: store.lessonProgress || {},
    completedLessonIds: completedIds,
    completedCount: completedIds.length,
    totalCourseLessons: allLessons.length,
    availableLessonsCount: availableLessons.length,
    completedAvailableCount,
    coursePercent,
    availablePercent,
    quizAttemptsCount: quizAttempts.length,
    totalQuizQuestions,
    totalCorrectAnswers,
    accuracyPercent,
    recentlyCompleted,
    learningActivities: (store.learningActivities || []).slice(0, 10)
  };
}

function toIso(val) {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val.toDate === 'function') return val.toDate().toISOString();
  return new Date().toISOString();
}

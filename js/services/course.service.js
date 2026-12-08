import { BEGINNER_COURSE } from '../data/course-data.js';
import { getFirebaseServices } from '../config/firebase.js';

/**
 * Course & Lesson Service
 * Uses structured local course data with optional Firestore public content sync.
 */
export async function getBeginnerCourse() {
  const fb = await getFirebaseServices();
  if (fb) {
    try {
      const { doc, getDoc } = fb.firestoreApi;
      const snap = await getDoc(doc(fb.db, 'courses', BEGINNER_COURSE.id));
      if (snap.exists() && Array.isArray(snap.data().modules) && snap.data().modules.length > 0) {
        return snap.data();
      }
    } catch {
      // Fallback cleanly to local structured course data
    }
  }
  return BEGINNER_COURSE;
}

export function getAllLessonsFlat(course = BEGINNER_COURSE) {
  return course.modules.flatMap((mod) =>
    mod.lessons.map((lesson) => ({
      ...lesson,
      moduleTitle: mod.title
    }))
  );
}

export function getAvailableLessons(course = BEGINNER_COURSE) {
  return getAllLessonsFlat(course).filter((lesson) => lesson.status === 'available');
}

export function getLessonById(lessonId, course = BEGINNER_COURSE) {
  return getAllLessonsFlat(course).find((lesson) => lesson.id === lessonId) || null;
}

export function getNextLesson(completedLessonIds = [], course = BEGINNER_COURSE) {
  const available = getAvailableLessons(course);
  const completedSet = new Set(completedLessonIds);
  return available.find((lesson) => !completedSet.has(lesson.id)) || available[0] || null;
}

import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { requireAuth } from '../services/auth.service.js';
import { getBeginnerCourse, getLessonById, getNextLesson } from '../services/course.service.js';
import { getStudentProgress } from '../services/progress.service.js';
import { el, formatRelativeDate } from '../utils/dom.js';
import { applyTranslations, getLanguage, onLanguageChange, pickLang, t } from '../utils/i18n.js';

async function initDashboard() {
  const user = await requireAuth();
  if (!user) return;

  const [course, progress] = await Promise.all([
    getBeginnerCourse(),
    getStudentProgress(user)
  ]);

  const renderPage = () => {
    const lang = getLanguage();
    applyTranslations();
    renderNavbar({ activePage: 'dashboard', user });
    renderFooter();

    // Welcome & demo indicator
    const nameEl = document.getElementById('dash-student-name');
    if (nameEl) nameEl.textContent = user.displayName;

    const demoBadge = document.getElementById('dash-demo-badge');
    if (demoBadge) demoBadge.classList.toggle('hidden', !user.isDemo);

    // Next lesson CTA
    const nextLesson = getNextLesson(progress.completedLessonIds, course);
    const continueBtn = document.getElementById('dash-continue-btn');
    const nextLessonTitleEl = document.getElementById('dash-next-lesson-title');
    if (nextLesson && continueBtn) {
      continueBtn.href = `lesson.html?id=${nextLesson.id}`;
      if (nextLessonTitleEl) nextLessonTitleEl.textContent = pickLang(nextLesson.title, lang);
    }

    // Course progress bar & honest percentage
    const progressFill = document.getElementById('dash-progress-fill');
    const progressText = document.getElementById('dash-progress-text');
    if (progressFill) {
      progressFill.style.width = `${progress.coursePercent}%`;
    }
    if (progressText) {
      progressText.textContent =
        lang === 'om'
          ? `Barnoota ${progress.completedCount} / ${progress.totalCourseLessons} xumurte (${progress.coursePercent}%) • Qophaa'aa jiru: ${progress.completedAvailableCount}/${progress.availableLessonsCount}`
          : `${progress.completedCount} / ${progress.totalCourseLessons} lessons completed (${progress.coursePercent}%) • MVP Ready: ${progress.completedAvailableCount}/${progress.availableLessonsCount}`;
    }

    // Real learning stats (never fabricated)
    setText('stat-completed-lessons', String(progress.completedCount));
    setText('stat-quiz-attempts', String(progress.quizAttemptsCount));
    setText(
      'stat-accuracy',
      progress.accuracyPercent === null ? '—' : `${progress.accuracyPercent}%`
    );

    // Today's learning plan links
    const planLessonLink = document.getElementById('plan-lesson-link');
    const planVocabLink = document.getElementById('plan-vocab-link');
    const planTutorLink = document.getElementById('plan-tutor-link');
    if (nextLesson) {
      if (planLessonLink) planLessonLink.href = `lesson.html?id=${nextLesson.id}`;
      if (planVocabLink) planVocabLink.href = `lesson.html?id=${nextLesson.id}#vocab-section`;
      if (planTutorLink) planTutorLink.href = `tutor.html?lesson=${nextLesson.id}`;
    }

    // Recently completed lessons
    const completedHost = document.getElementById('dash-completed-list');
    if (completedHost) {
      completedHost.innerHTML = '';
      if (progress.recentlyCompleted.length === 0) {
        completedHost.appendChild(
          el('p', {
            className: 'text-sm muted mt-1',
            textContent:
              lang === 'om'
                ? 'Hanga ammaatti barnoonni xumurame hin jiru. Barnoota 1ffaa jalqabi!'
                : 'No lessons completed yet. Start Lesson 1 to see your progress here!'
          })
        );
      } else {
        const ul = el('ul', { className: 'activity-list' });
        progress.recentlyCompleted.slice(0, 5).forEach((entry) => {
          const lesson = getLessonById(entry.lessonId, course);
          const title = lesson ? pickLang(lesson.title, lang) : entry.lessonId;
          ul.appendChild(
            el('li', { className: 'activity-item' }, [
              el('a', { href: `lesson.html?id=${entry.lessonId}`, style: 'font-weight:600;', textContent: title }),
              el('span', { className: 'badge badge-success', textContent: t('lessonStatusDone') })
            ])
          );
        });
        completedHost.appendChild(ul);
      }
    }

    // Recent activities
    const activityHost = document.getElementById('dash-activity-list');
    if (activityHost) {
      activityHost.innerHTML = '';
      if (progress.learningActivities.length === 0) {
        activityHost.appendChild(
          el('p', { className: 'text-sm muted mt-1', textContent: t('dashNoActivity') })
        );
      } else {
        const ul = el('ul', { className: 'activity-list' });
        progress.learningActivities.slice(0, 6).forEach((act) => {
          ul.appendChild(
            el('li', { className: 'activity-item' }, [
              el('span', { textContent: lang === 'om' ? act.labelOm : act.labelEn }),
              el('span', { className: 'text-xs muted', textContent: formatRelativeDate(act.createdAt, lang) })
            ])
          );
        });
        activityHost.appendChild(ul);
      }
    }
  };

  renderPage();
  onLanguageChange(renderPage);
}

function setText(id, val) {
  const node = document.getElementById(id);
  if (node) node.textContent = val;
}

initDashboard();

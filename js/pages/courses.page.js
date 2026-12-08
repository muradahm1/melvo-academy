import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { getCurrentUser } from '../services/auth.service.js';
import { getBeginnerCourse } from '../services/course.service.js';
import { getStudentProgress } from '../services/progress.service.js';
import { el } from '../utils/dom.js';
import { applyTranslations, getLanguage, onLanguageChange, pickLang, t } from '../utils/i18n.js';

async function initCoursesPage() {
  const user = await getCurrentUser();
  const [course, progress] = await Promise.all([
    getBeginnerCourse(),
    user ? getStudentProgress(user) : Promise.resolve({ completedLessonIds: [], coursePercent: 0, completedCount: 0, totalCourseLessons: 20 })
  ]);

  const completedSet = new Set(progress.completedLessonIds || []);

  const renderPage = () => {
    const lang = getLanguage();
    applyTranslations();
    renderNavbar({ activePage: 'courses', user });
    renderFooter();

    const progressFill = document.getElementById('course-progress-fill');
    const progressLabel = document.getElementById('course-progress-label');
    if (progressFill) progressFill.style.width = `${progress.coursePercent || 0}%`;
    if (progressLabel) {
      progressLabel.textContent = user
        ? (lang === 'om'
            ? `Guddina kee: ${progress.completedCount}/${progress.totalCourseLessons} (${progress.coursePercent}%)`
            : `Your progress: ${progress.completedCount}/${progress.totalCourseLessons} (${progress.coursePercent}%)`)
        : (lang === 'om'
            ? 'Guddina kee galmeessuuf seeni yookaan Demo Mode fayyadami.'
            : 'Sign in or enter Demo Mode to save your progress.');
    }

    const host = document.getElementById('modules-container');
    if (!host) return;
    host.innerHTML = '';

    course.modules.forEach((mod) => {
      const moduleCard = el('section', { className: 'card' }, [
        el('div', { className: 'module-card-header' }, [
          el('div', {}, [
            el('h2', { style: 'font-size:1.2rem;', textContent: pickLang(mod.title, lang) }),
            el('p', { className: 'text-sm muted', style: 'margin:0;', textContent: pickLang(mod.description, lang) })
          ]),
          el('span', {
            className: 'badge badge-muted',
            textContent: `${mod.lessons.length} ${lang === 'om' ? 'Barnoota' : 'Lessons'}`
          })
        ]),
        el('div', { className: 'lesson-list' },
          mod.lessons.map((lesson) => {
            const isAvailable = lesson.status === 'available';
            const isCompleted = completedSet.has(lesson.id);

            let badgeClass = 'badge-muted';
            let badgeText = t('lessonStatusUpcoming');
            if (isCompleted) {
              badgeClass = 'badge-success';
              badgeText = t('lessonStatusDone');
            } else if (isAvailable) {
              badgeClass = 'badge-primary';
              badgeText = t('lessonStatusReady');
            }

            const actionNode = isAvailable
              ? el('a', {
                  href: `lesson.html?id=${lesson.id}`,
                  className: `btn btn-sm ${isCompleted ? 'btn-secondary' : 'btn-primary'}`,
                  textContent: isCompleted ? t('lessonReviewBtn') : t('lessonOpenBtn')
                })
              : el('span', { className: 'badge badge-muted', textContent: t('lessonStatusUpcoming') });

            return el('div', { className: `lesson-row ${!isAvailable ? 'is-upcoming' : ''}` }, [
              el('div', {}, [
                el('div', { style: 'display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;' }, [
                  el('span', { className: 'lesson-row-title', textContent: pickLang(lesson.title, lang) }),
                  el('span', { className: `badge ${badgeClass}`, textContent: badgeText })
                ]),
                el('div', { className: 'lesson-row-sub', textContent: pickLang(lesson.objective, lang) })
              ]),
              actionNode
            ]);
          })
        )
      ]);
      host.appendChild(moduleCard);
    });
  };

  renderPage();
  onLanguageChange(renderPage);
}

initCoursesPage();

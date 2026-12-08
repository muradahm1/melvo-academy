import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { renderVideoLesson } from '../components/video-lesson.js';
import { renderQuizEngine } from '../components/quiz-engine.js';
import { requireAuth } from '../services/auth.service.js';
import { getAvailableLessons, getBeginnerCourse, getLessonById } from '../services/course.service.js';
import { getStudentProgress, markLessonComplete, recordQuizAttempt } from '../services/progress.service.js';
import { el, showToast, speakEnglish } from '../utils/dom.js';
import { applyTranslations, getLanguage, onLanguageChange, pickLang, t } from '../utils/i18n.js';

async function initLessonPage() {
  const user = await requireAuth();
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'm1-l1';

  const course = await getBeginnerCourse();
  let lesson = getLessonById(requestedId, course);
  if (!lesson || lesson.status !== 'available') {
    lesson = getAvailableLessons(course)[0];
  }

  let progress = await getStudentProgress(user);

  const renderPage = () => {
    const lang = getLanguage();
    applyTranslations();
    renderNavbar({ activePage: 'courses', user });
    renderFooter();

    const isCompleted = progress.completedLessonIds.includes(lesson.id);

    // Header & Objective
    document.getElementById('lesson-title').textContent = pickLang(lesson.title, lang);
    document.getElementById('lesson-objective').textContent = pickLang(lesson.objective, lang);
    document.getElementById('lesson-duration').textContent = `${lesson.durationMinutes || 10} min`;

    const statusBadge = document.getElementById('lesson-status-badge');
    if (statusBadge) {
      statusBadge.className = `badge ${isCompleted ? 'badge-success' : 'badge-primary'}`;
      statusBadge.textContent = isCompleted ? t('lessonStatusDone') : t('lessonStatusReady');
    }

    // Tutor deep-link
    const tutorLink = document.getElementById('lesson-tutor-link');
    if (tutorLink) tutorLink.href = `tutor.html?lesson=${lesson.id}`;

    // Video component
    renderVideoLesson(document.getElementById('video-lesson-host'), lesson.video);

    // Afaan Oromo Explanation (always primary, plus optional English notes)
    const explainHost = document.getElementById('lesson-explanation-host');
    explainHost.innerHTML = '';
    const omList = el('ul', { style: 'display:flex;flex-direction:column;gap:0.65rem;' },
      (lesson.explanationOm || []).map((line) => el('li', { textContent: line }))
    );
    explainHost.appendChild(omList);

    if (lang === 'en' && Array.isArray(lesson.explanationEn)) {
      const enBox = el('div', { className: 'transcript-box mt-2' }, [
        el('strong', { textContent: 'English Summary: ' }),
        el('ul', { className: 'mt-1', style: 'display:flex;flex-direction:column;gap:0.45rem;' },
          lesson.explanationEn.map((line) => el('li', { textContent: line }))
        )
      ]);
      explainHost.appendChild(enBox);
    }

    // English Examples
    const examplesHost = document.getElementById('lesson-examples-host');
    examplesHost.innerHTML = '';
    (lesson.examples || []).forEach((ex) => {
      examplesHost.appendChild(
        el('div', { className: 'example-item' }, [
          el('div', {}, [
            el('div', { style: 'font-weight:700;font-size:1.02rem;', textContent: ex.en }),
            el('div', { style: 'color:var(--color-primary);font-weight:600;font-size:0.9rem;', textContent: ex.om }),
            ex.pron ? el('div', { className: 'vocab-pron', textContent: `Pronunciation: /${ex.pron}/` }) : null
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            textContent: '🔊',
            title: 'Listen',
            onClick: () => speakEnglish(ex.en)
          })
        ])
      );
    });

    // Vocabulary
    const vocabHost = document.getElementById('lesson-vocab-host');
    vocabHost.innerHTML = '';
    (lesson.vocabulary || []).forEach((v) => {
      vocabHost.appendChild(
        el('div', { className: 'vocab-card' }, [
          el('div', { className: 'vocab-head' }, [
            el('span', { className: 'vocab-word', textContent: v.word }),
            el('button', {
              type: 'button',
              className: 'speak-btn',
              textContent: '🔊',
              title: 'Listen',
              onClick: () => speakEnglish(v.word)
            })
          ]),
          el('div', { className: 'vocab-pron', textContent: `/${v.pron}/` }),
          el('div', { className: 'vocab-om', textContent: v.om }),
          el('div', { className: 'text-sm muted', textContent: v.example })
        ])
      );
    });

    // Quiz Engine
    renderQuizEngine(document.getElementById('lesson-quiz-host'), {
      questions: lesson.quiz || [],
      onCompleteAttempt: async ({ totalQuestions, correctCount }) => {
        progress = await recordQuizAttempt(user, lesson, { totalQuestions, correctCount });
        showToast(
          lang === 'om' ? 'Bu\'aan shaakalaa galmaa\'eera!' : 'Quiz score saved!',
          'success'
        );
      }
    });

    // Completion button
    const completeBtn = document.getElementById('lesson-complete-btn');
    if (completeBtn) {
      completeBtn.textContent = isCompleted ? t('lessonCompletedState') : t('lessonCompleteBtn');
      completeBtn.className = `btn btn-block ${isCompleted ? 'btn-secondary' : 'btn-primary'}`;
      completeBtn.disabled = isCompleted;
    }

    // Sidebar available lessons quick nav
    const navList = document.getElementById('lesson-sidebar-list');
    if (navList) {
      navList.innerHTML = '';
      getAvailableLessons(course).forEach((avail) => {
        const done = progress.completedLessonIds.includes(avail.id);
        navList.appendChild(
          el('a', {
            href: `lesson.html?id=${avail.id}`,
            className: `nav-link ${avail.id === lesson.id ? 'active' : ''}`,
            style: 'display:flex;justify-content:space-between;align-items:center;',
            textContent: pickLang(avail.title, lang)
          }, done ? [el('span', { className: 'badge badge-success', textContent: '✓' })] : [])
        );
      });
    }
  };

  // Handle Mark Complete button
  const completeBtn = document.getElementById('lesson-complete-btn');
  if (completeBtn) {
    completeBtn.addEventListener('click', async () => {
      completeBtn.disabled = true;
      progress = await markLessonComplete(user, lesson);
      const lang = getLanguage();
      showToast(
        lang === 'om' ? 'Baga gammaddan! Barnoota kana xumurteetta.' : 'Great job! Lesson marked complete.',
        'success'
      );
      renderPage();
    });
  }

  renderPage();
  onLanguageChange(renderPage);
}

initLessonPage();

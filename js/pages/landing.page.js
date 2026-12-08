import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { getCurrentUser, enterDemoMode } from '../services/auth.service.js';
import { getBeginnerCourse } from '../services/course.service.js';
import { generateGuidedDemoReply } from '../services/ai.service.js';
import { el } from '../utils/dom.js';
import { applyTranslations, getLanguage, onLanguageChange, pickLang, t } from '../utils/i18n.js';

async function initLanding() {
  const user = await getCurrentUser();
  const course = await getBeginnerCourse();

  const renderAll = () => {
    applyTranslations();
    renderNavbar({ activePage: 'home', user });
    renderFooter();
    renderCoursePreview(course);
  };

  renderAll();
  onLanguageChange(renderAll);

  // Wire instant Demo buttons
  document.querySelectorAll('[data-action="enter-demo"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      enterDemoMode();
      window.location.href = 'dashboard.html';
    });
  });

  // Wire interactive AI Tutor Demo widget
  initLandingTutorDemo();
}

function renderCoursePreview(course) {
  const host = document.getElementById('landing-course-modules');
  if (!host || !course) return;
  const lang = getLanguage();
  host.innerHTML = '';

  course.modules.forEach((mod) => {
    const availableCount = mod.lessons.filter((l) => l.status === 'available').length;
    const card = el('article', { className: 'card module-preview-card' }, [
      el('div', {}, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.6rem;' }, [
          el('span', {
            className: `badge ${availableCount > 0 ? 'badge-primary' : 'badge-muted'}`,
            textContent: availableCount > 0
              ? (lang === 'om' ? `Barnoota ${availableCount} Qophaa'aa` : `${availableCount} Ready Now`)
              : t('lessonStatusUpcoming')
          })
        ]),
        el('h3', { style: 'font-size:1.05rem;', textContent: pickLang(mod.title, lang) }),
        el('p', { className: 'text-sm muted', textContent: pickLang(mod.description, lang) })
      ]),
      el('ul', { className: 'module-preview-topics' },
        mod.lessons.map((lesson) =>
          el('li', { textContent: `• ${pickLang(lesson.title, lang)}` })
        )
      )
    ]);
    host.appendChild(card);
  });
}

function initLandingTutorDemo() {
  const messagesEl = document.getElementById('landing-demo-messages');
  const formEl = document.getElementById('landing-demo-form');
  const inputEl = document.getElementById('landing-demo-input');
  if (!messagesEl || !formEl || !inputEl) return;

  const appendBubble = (role, text) => {
    const bubble = el('div', {
      className: `demo-bubble ${role === 'student' ? 'demo-bubble-student' : 'demo-bubble-ai'}`,
      textContent: text
    });
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const runExample = (text) => {
    const clean = text.trim();
    if (!clean) return;
    appendBubble('student', clean);
    const reply = generateGuidedDemoReply(clean);
    setTimeout(() => appendBubble('ai', reply), 180);
  };

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value;
    if (!val.trim()) return;
    inputEl.value = '';
    runExample(val);
  });

  document.querySelectorAll('[data-demo-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => {
      runExample(chip.getAttribute('data-demo-prompt'));
    });
  });
}

initLanding();

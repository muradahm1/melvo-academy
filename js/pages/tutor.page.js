import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { requireAuth } from '../services/auth.service.js';
import { getAvailableLessons, getBeginnerCourse, getLessonById } from '../services/course.service.js';
import { clearTutorHistory, loadTutorHistory, sendTutorMessage } from '../services/ai.service.js';
import { recordTutorActivity } from '../services/progress.service.js';
import { el, showToast, speakEnglish } from '../utils/dom.js';
import { applyTranslations, getLanguage, onLanguageChange, pickLang, t } from '../utils/i18n.js';

async function initTutorPage() {
  const user = await requireAuth();
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const course = await getBeginnerCourse();
  const availableLessons = getAvailableLessons(course);

  let selectedLessonId = params.get('lesson') || 'm1-l3';
  if (!availableLessons.some((l) => l.id === selectedLessonId)) {
    selectedLessonId = availableLessons[0]?.id || 'm1-l3';
  }

  let history = await loadTutorHistory(user, selectedLessonId);
  let lastMode = history.at(-1)?.mode || 'ready';

  const selectEl = document.getElementById('tutor-lesson-select');
  const messagesEl = document.getElementById('tutor-messages');
  const formEl = document.getElementById('tutor-form');
  const inputEl = document.getElementById('tutor-input');
  const sendBtn = document.getElementById('tutor-send-btn');
  const clearBtn = document.getElementById('tutor-clear-btn');
  const suggestionsEl = document.getElementById('tutor-suggestions');
  const modeBadgeEl = document.getElementById('tutor-mode-badge');

  const getActiveLesson = () => getLessonById(selectedLessonId, course) || availableLessons[0];

  const renderLessonSelect = () => {
    if (!selectEl) return;
    const lang = getLanguage();
    selectEl.innerHTML = '';
    availableLessons.forEach((l) => {
      selectEl.appendChild(
        el('option', {
          value: l.id,
          textContent: pickLang(l.title, lang),
          selected: l.id === selectedLessonId ? 'selected' : null
        })
      );
    });
  };

  const renderModeBadge = () => {
    if (!modeBadgeEl) return;
    const lang = getLanguage();
    if (lastMode === 'gemini-live') {
      modeBadgeEl.className = 'badge badge-success';
      modeBadgeEl.textContent = lang === 'om' ? 'Barsiisaa AI (Live)' : 'Live AI Tutor';
    } else if (lastMode === 'demo-fallback') {
      modeBadgeEl.className = 'badge badge-accent';
      modeBadgeEl.textContent = lang === 'om' ? 'Haala Demo (Guided Tutor)' : 'Demo Guided Tutor';
    } else {
      modeBadgeEl.className = 'badge badge-primary';
      modeBadgeEl.textContent = lang === 'om' ? 'Qophaa\'aa' : 'Ready';
    }
  };

  const renderMessages = (isLoading = false) => {
    if (!messagesEl) return;
    const lang = getLanguage();
    messagesEl.innerHTML = '';

    if (history.length === 0) {
      const lesson = getActiveLesson();
      const welcomeText =
        lang === 'om'
          ? `Akkam ${user.displayName}! Ani barsiisaa Ingiliffaa kee ti. Har'a "${pickLang(lesson.title, 'om')}" shaakalla.\n\nHima salphaa tokko Ingiliffaan naaf barreessi — yoo dogoggora uumtes hin yaadda'in, waliin sirreessina!`
          : `Hello ${user.displayName}! I am your AI English tutor. Today we are practicing "${pickLang(lesson.title, 'en')}".\n\nWrite a short English sentence below — mistakes are welcome, we learn step by step!`;

      messagesEl.appendChild(createMessageNode({ role: 'assistant', content: welcomeText }, lang));
    } else {
      history.forEach((msg) => {
        messagesEl.appendChild(createMessageNode(msg, lang));
      });
    }

    if (isLoading) {
      messagesEl.appendChild(
        el('div', { className: 'chat-bubble-wrap assistant' }, [
          el('div', { className: 'chat-bubble' }, [
            el('div', { className: 'typing-dots' }, [el('span'), el('span'), el('span')])
          ])
        ])
      );
    }

    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const renderSuggestions = () => {
    if (!suggestionsEl) return;
    const prompts = [
      'I from Ethiopia.',
      'Hello! How are you?',
      'My name is Bona.',
      'Afaan Oromoon naaf ibsi'
    ];
    suggestionsEl.innerHTML = '';
    prompts.forEach((text) => {
      suggestionsEl.appendChild(
        el('button', {
          type: 'button',
          className: 'demo-chip',
          textContent: text,
          onClick: () => {
            if (inputEl) {
              inputEl.value = text;
              inputEl.focus();
            }
          }
        })
      );
    });
  };

  const renderPage = () => {
    applyTranslations();
    renderNavbar({ activePage: 'tutor', user });
    renderFooter();
    renderLessonSelect();
    renderModeBadge();
    renderSuggestions();
    renderMessages(false);
  };

  const sendMessageFlow = async (text) => {
    const clean = text.trim();
    if (!clean) return;
    if (inputEl) inputEl.value = '';
    if (sendBtn) sendBtn.disabled = true;

    const tempHistory = [...history, { role: 'user', content: clean }];
    history = tempHistory;
    renderMessages(true);

    try {
      const lesson = getActiveLesson();
      const result = await sendTutorMessage({
        user,
        lesson,
        history: tempHistory.slice(0, -1),
        text: clean
      });
      history = [...tempHistory, result.assistantMsg];
      lastMode = result.mode;
      await recordTutorActivity(user, lesson.id);
      renderModeBadge();
      renderMessages(false);
    } catch (err) {
      history = tempHistory.slice(0, -1);
      renderMessages(false);
      showToast(err.message, 'error');
    } finally {
      if (sendBtn) sendBtn.disabled = false;
      if (inputEl) inputEl.focus();
    }
  };

  if (selectEl) {
    selectEl.addEventListener('change', async () => {
      selectedLessonId = selectEl.value;
      history = await loadTutorHistory(user, selectedLessonId);
      lastMode = history.at(-1)?.mode || 'ready';
      renderModeBadge();
      renderMessages(false);
    });
  }

  if (formEl) {
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      sendMessageFlow(inputEl.value);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      await clearTutorHistory(user, selectedLessonId);
      history = [];
      lastMode = 'ready';
      renderModeBadge();
      renderMessages(false);
      showToast(
        getLanguage() === 'om' ? 'Haasaan haqameera.' : 'Conversation cleared.',
        'default'
      );
    });
  }

  renderPage();
  onLanguageChange(renderPage);
}

function createMessageNode(msg, lang) {
  const isAssistant = msg.role === 'assistant';
  const metaChildren = [
    el('span', { textContent: isAssistant ? (lang === 'om' ? 'Barsiisaa AI' : 'AI Tutor') : (lang === 'om' ? 'Ati' : 'You') })
  ];

  if (isAssistant) {
    metaChildren.push(
      el('button', {
        type: 'button',
        className: 'speak-btn',
        textContent: `🔊 ${t('tutorListenBtn')}`,
        onClick: () => speakEnglish(msg.content)
      })
    );
  }

  return el('div', { className: `chat-bubble-wrap ${isAssistant ? 'assistant' : 'user'}` }, [
    el('div', { className: 'chat-bubble', textContent: msg.content }),
    el('div', { className: 'chat-meta' }, metaChildren)
  ]);
}

initTutorPage();

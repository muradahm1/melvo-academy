import { el } from '../utils/dom.js';
import { getLanguage } from '../utils/i18n.js';

/**
 * Pure answer evaluator for all 4 supported question types.
 */
export function evaluateQuizQuestion(question, userAnswer) {
  if (!question) return { isCorrect: false, correctDisplay: '' };

  if (question.type === 'multiple_choice') {
    const selectedIndex = Number(userAnswer);
    return {
      isCorrect: selectedIndex === question.correctIndex,
      correctDisplay: question.options[question.correctIndex] || ''
    };
  }

  if (question.type === 'fill_blank' || question.type === 'translate') {
    const normalized = String(userAnswer || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
    const accepted = (question.acceptedAnswers || []).map((a) => a.trim().toLowerCase());
    return {
      isCorrect: accepted.includes(normalized),
      correctDisplay: question.correctDisplay || question.acceptedAnswers?.[0] || ''
    };
  }

  if (question.type === 'match') {
    const pairs = question.pairs || [];
    const answers = userAnswer || {};
    const isCorrect = pairs.length > 0 && pairs.every((p) => answers[p.en] === p.om);
    return {
      isCorrect,
      correctDisplay: pairs.map((p) => `${p.en} = ${p.om}`).join(' | ')
    };
  }

  return { isCorrect: false, correctDisplay: '' };
}

/**
 * Renders interactive practice & quiz exercises for a lesson and reports score on submission.
 */
export function renderQuizEngine(container, { questions = [], onCompleteAttempt }) {
  if (!container) return;
  container.innerHTML = '';

  const lang = getLanguage();
  const responses = new Map();
  const questionCards = new Map();

  questions.forEach((q, qIndex) => {
    const feedbackEl = el('div', { className: 'quiz-feedback hidden' });
    const card = el('div', { className: 'quiz-question-card' }, [
      el('div', { className: 'text-xs muted mb-1', textContent: `${lang === 'om' ? 'Gaaffii' : 'Question'} ${qIndex + 1} / ${questions.length}` }),
      el('div', { style: 'font-weight:700;font-size:1rem;', textContent: q.promptEn }),
      el('div', { className: 'text-sm', style: 'color:var(--color-primary);font-weight:600;margin-top:0.2rem;', textContent: q.promptOm })
    ]);

    if (q.type === 'multiple_choice') {
      const optsWrap = el('div', { className: 'quiz-options' });
      q.options.forEach((opt, optIdx) => {
        const btn = el('button', {
          type: 'button',
          className: 'quiz-option-btn',
          textContent: `${String.fromCharCode(65 + optIdx)}. ${opt}`,
          onClick: () => {
            optsWrap.querySelectorAll('.quiz-option-btn').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            responses.set(q.id, optIdx);
            showSingleFeedback(q, optIdx, feedbackEl, lang);
          }
        });
        optsWrap.appendChild(btn);
      });
      card.appendChild(optsWrap);
    } else if (q.type === 'fill_blank' || q.type === 'translate') {
      const input = el('input', {
        type: 'text',
        className: 'form-input',
        placeholder: q.placeholder || '',
        'aria-label': q.promptEn
      });
      const checkBtn = el('button', {
        type: 'button',
        className: 'btn btn-secondary btn-sm',
        textContent: lang === 'om' ? 'Mirkaneeffadhu' : 'Check',
        onClick: () => {
          responses.set(q.id, input.value);
          showSingleFeedback(q, input.value, feedbackEl, lang);
        }
      });
      input.addEventListener('input', () => {
        responses.set(q.id, input.value);
      });
      card.appendChild(
        el('div', { style: 'display:flex;gap:0.5rem;margin-top:0.75rem;flex-wrap:wrap;' }, [input, checkBtn])
      );
    } else if (q.type === 'match') {
      const omOptions = [...q.pairs.map((p) => p.om)].sort();
      const matchState = {};
      const matchGrid = el('div', { className: 'match-grid' });

      q.pairs.forEach((pair) => {
        const select = el('select', { className: 'form-select', 'aria-label': pair.en }, [
          el('option', { value: '', textContent: lang === 'om' ? '-- Hiika filadhu --' : '-- Choose meaning --' }),
          ...omOptions.map((omVal) => el('option', { value: omVal, textContent: omVal }))
        ]);
        select.addEventListener('change', () => {
          matchState[pair.en] = select.value;
          responses.set(q.id, { ...matchState });
        });
        matchGrid.appendChild(
          el('div', { className: 'match-row' }, [
            el('strong', { textContent: pair.en }),
            select
          ])
        );
      });

      const checkMatchBtn = el('button', {
        type: 'button',
        className: 'btn btn-secondary btn-sm mt-1',
        textContent: lang === 'om' ? 'Walitti Firoomsa Mirkaneeffadhu' : 'Check Matches',
        onClick: () => {
          responses.set(q.id, { ...matchState });
          showSingleFeedback(q, matchState, feedbackEl, lang);
        }
      });

      card.appendChild(matchGrid);
      card.appendChild(checkMatchBtn);
    }

    card.appendChild(feedbackEl);
    questionCards.set(q.id, feedbackEl);
    container.appendChild(card);
  });

  const summaryBox = el('div', { className: 'alert alert-info hidden mt-2' });
  const submitBtn = el('button', {
    type: 'button',
    className: 'btn btn-primary',
    textContent: lang === 'om' ? 'Deebii Hundaa Galmeessi' : 'Submit Practice & Save Score',
    onClick: async () => {
      let correctCount = 0;
      questions.forEach((q) => {
        const ans = responses.get(q.id);
        const result = showSingleFeedback(q, ans, questionCards.get(q.id), lang);
        if (result.isCorrect) correctCount += 1;
      });

      summaryBox.className = `alert ${correctCount === questions.length ? 'alert-success' : 'alert-info'} mt-2`;
      summaryBox.textContent =
        lang === 'om'
          ? `Bu'aa Shaakalaa: Gaaffilee ${questions.length} keessaa ${correctCount} sirreessite! Guddinni kee galmaa'eera.`
          : `Practice Saved: You answered ${correctCount} out of ${questions.length} correctly!`;

      if (typeof onCompleteAttempt === 'function') {
        await onCompleteAttempt({
          totalQuestions: questions.length,
          correctCount
        });
      }
    }
  });

  container.appendChild(
    el('div', { className: 'mt-2' }, [submitBtn, summaryBox])
  );
}

function showSingleFeedback(question, userAnswer, feedbackEl, lang) {
  const result = evaluateQuizQuestion(question, userAnswer);
  if (!feedbackEl) return result;

  const explanation = lang === 'om' ? question.explanationOm : question.explanationEn;
  const prefix = result.isCorrect
    ? lang === 'om' ? '✓ Sirriidha! ' : '✓ Correct! '
    : lang === 'om' ? '✕ Deebii sirrii miti. ' : '✕ Not quite right. ';

  const correctSentenceLabel = lang === 'om' ? 'Deebii sirrii: ' : 'Correct answer: ';

  feedbackEl.className = `quiz-feedback ${result.isCorrect ? 'correct' : 'wrong'}`;
  feedbackEl.textContent = `${prefix}${explanation} (${correctSentenceLabel}${result.correctDisplay})`;
  return result;
}

import { el, speakEnglish } from '../utils/dom.js';
import { getLanguage, pickLang } from '../utils/i18n.js';

/**
 * Short Video Learning Component
 * Supports embedded video URL (MP4/YouTube) or an interactive captioned placeholder
 * when video media assets are not yet attached.
 */
export function renderVideoLesson(container, videoData) {
  if (!container || !videoData) return;
  container.innerHTML = '';

  const lang = getLanguage();
  const title = pickLang(videoData.title, lang);
  const desc = pickLang(videoData.description, lang);
  const transcript = pickLang(videoData.transcript, lang);

  const stage = el('div', { className: 'video-frame-wrap' });

  if (videoData.videoUrl) {
    if (videoData.videoUrl.includes('youtube.com') || videoData.videoUrl.includes('youtu.be')) {
      stage.appendChild(
        el('iframe', {
          className: 'video-iframe',
          src: videoData.videoUrl,
          title,
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true'
        })
      );
    } else {
      const videoEl = el('video', {
        className: 'video-iframe',
        controls: 'true',
        preload: 'metadata',
        src: videoData.videoUrl
      });
      stage.appendChild(videoEl);
    }
  } else {
    // Interactive captioned placeholder (no copyrighted external video used)
    let activeIdx = 0;
    const expressions = videoData.expressions || [];
    const captionEn = el('div', { className: 'en-line', style: 'color:#fff;font-weight:700;font-size:1.1rem;' });
    const captionOm = el('div', { className: 'om-line', style: 'color:#fde68a;font-size:0.92rem;margin-top:0.2rem;' });
    const counter = el('span', { className: 'badge badge-accent' });

    const updateCaption = () => {
      const item = expressions[activeIdx] || { en: title, om: desc };
      captionEn.textContent = item.en;
      captionOm.textContent = item.om;
      counter.textContent = `${activeIdx + 1} / ${Math.max(1, expressions.length)}`;
    };
    updateCaption();

    stage.appendChild(
      el('div', { className: 'video-placeholder-stage' }, [
        el('div', { style: 'display:flex;justify-content:space-between;width:100%;align-items:center;gap:0.5rem;flex-wrap:wrap;' }, [
          el('span', {
            className: 'badge badge-primary',
            textContent: lang === 'om' ? 'Viidiyoo Fakkeenyaa (Interactive Preview)' : 'Guided Video Preview (Placeholder)'
          }),
          counter
        ]),
        el('h3', { style: 'color:#fff;margin:0;', textContent: title }),
        el('p', { style: 'color:rgba(255,255,255,0.88);margin:0;font-size:0.92rem;', textContent: desc }),
        el('div', { className: 'video-caption-bar' }, [captionEn, captionOm]),
        el('div', { style: 'display:flex;gap:0.5rem;flex-wrap:wrap;' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-accent btn-sm',
            textContent: lang === 'om' ? '🔊 Sagalee Dhaggeeffadhu' : '🔊 Listen',
            onClick: () => {
              const current = expressions[activeIdx];
              if (current) speakEnglish(current.en);
            }
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            textContent: lang === 'om' ? 'Hima Itti Aanu →' : 'Next Expression →',
            onClick: () => {
              if (expressions.length > 0) {
                activeIdx = (activeIdx + 1) % expressions.length;
                updateCaption();
              }
            }
          })
        ])
      ])
    );
  }

  container.appendChild(stage);

  // Transcript block
  container.appendChild(
    el('div', { className: 'transcript-box' }, [
      el('strong', {
        textContent: lang === 'om' ? 'Barreeffama Viidiyoo (Transcript): ' : 'Video Transcript: '
      }),
      el('span', { textContent: transcript })
    ])
  );

  // Key expressions list
  if (Array.isArray(videoData.expressions) && videoData.expressions.length > 0) {
    const expList = el('div', { className: 'example-grid mt-2' },
      videoData.expressions.map((exp) =>
        el('div', { className: 'example-item' }, [
          el('div', {}, [
            el('div', { style: 'font-weight:700;', textContent: exp.en }),
            el('div', { className: 'text-sm muted', textContent: exp.om })
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            textContent: '🔊',
            title: 'Listen',
            onClick: () => speakEnglish(exp.en)
          })
        ])
      )
    );
    container.appendChild(expList);
  }

  // Post-watch practice micro-activity
  if (videoData.checkQuestion) {
    const cq = videoData.checkQuestion;
    const feedback = el('div', { className: 'quiz-feedback hidden' });
    const checkBox = el('div', { className: 'quiz-question-card mt-2' }, [
      el('div', { className: 'text-xs muted mb-1', textContent: lang === 'om' ? 'Shaakala Viidiyoo Boodaa:' : 'After Watching — Quick Check:' }),
      el('strong', { textContent: pickLang(cq.prompt, lang) }),
      el('div', { className: 'quiz-options' },
        cq.options.map((opt, idx) =>
          el('button', {
            type: 'button',
            className: 'quiz-option-btn',
            textContent: opt,
            onClick: (e) => {
              const allBtns = checkBox.querySelectorAll('.quiz-option-btn');
              allBtns.forEach((b) => b.classList.remove('is-correct', 'is-wrong'));
              if (idx === cq.correctIndex) {
                e.currentTarget.classList.add('is-correct');
                feedback.className = 'quiz-feedback correct';
                feedback.textContent = lang === 'om' ? 'Sirriidha! Baay\'ee gaarii.' : 'Correct! Well done.';
              } else {
                e.currentTarget.classList.add('is-wrong');
                feedback.className = 'quiz-feedback wrong';
                feedback.textContent = lang === 'om'
                  ? `Sirrii miti. Deebiin sirriin: "${cq.options[cq.correctIndex]}"`
                  : `Not quite. The correct answer is: "${cq.options[cq.correctIndex]}"`;
              }
            }
          })
        )
      ),
      feedback
    ]);
    container.appendChild(checkBox);
  }
}

import { APP_CONFIG } from '../config/app-config.js';
import { el } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function renderFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;

  const footer = el('div', { className: 'container' }, [
    el('div', { className: 'footer-grid' }, [
      el('div', {}, [
        el('div', { className: 'brand-link mb-1' }, [
          el('img', { src: 'assets/images/logo-mark.svg', alt: '', width: 30, height: 30 }),
          el('span', { textContent: APP_CONFIG.brandName })
        ]),
        el('p', { className: 'muted text-sm', textContent: t('footerDesc') }),
        el('p', { className: 'text-xs muted', textContent: t('footerNote') })
      ]),
      el('div', {}, [
        el('h4', { className: 'text-sm mb-1', textContent: t('footerNavTitle') }),
        el('div', { className: 'footer-links' }, [
          el('a', { href: 'index.html', textContent: t('navHome') }),
          el('a', { href: 'courses.html', textContent: t('navCourses') }),
          el('a', { href: 'dashboard.html', textContent: t('navDashboard') }),
          el('a', { href: 'tutor.html', textContent: t('navTutor') })
        ])
      ]),
      el('div', {}, [
        el('h4', { className: 'text-sm mb-1', textContent: t('footerLearnTitle') }),
        el('div', { className: 'footer-links' }, [
          el('a', { href: 'lesson.html?id=m1-l1', textContent: '1. English Alphabet' }),
          el('a', { href: 'lesson.html?id=m1-l2', textContent: '2. Greetings' }),
          el('a', { href: 'lesson.html?id=m1-l3', textContent: '3. Introducing Yourself' }),
          el('a', { href: 'login.html', textContent: t('navDemo') })
        ])
      ])
    ]),
    el('div', { className: 'footer-bottom' }, [
      el('span', { textContent: `© ${new Date().getFullYear()} ${APP_CONFIG.brandName}` }),
      el('span', { textContent: 'MVP • Afaan Oromo → English (A1)' })
    ])
  ]);

  host.innerHTML = '';
  host.appendChild(footer);
}

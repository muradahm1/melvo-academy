import { APP_CONFIG } from '../config/app-config.js';
import { el } from '../utils/dom.js';
import { getLanguage, setLanguage, t } from '../utils/i18n.js';
import { logoutUser } from '../services/auth.service.js';

/**
 * Renders the shared responsive top navigation bar.
 * @param {{ activePage: string, user: object|null }} options
 */
export function renderNavbar({ activePage = 'home', user = null } = {}) {
  const host = document.getElementById('site-header');
  if (!host) return;

  const lang = getLanguage();

  const buildLinks = () => {
    const items = [
      { id: 'home', href: 'index.html', label: t('navHome') },
      { id: 'courses', href: 'courses.html', label: t('navCourses') }
    ];
    if (user) {
      items.push(
        { id: 'dashboard', href: 'dashboard.html', label: t('navDashboard') },
        { id: 'tutor', href: 'tutor.html', label: t('navTutor') }
      );
    }
    return items;
  };

  const links = buildLinks();

  const langSwitch = el('div', { className: 'lang-switch', role: 'group', 'aria-label': 'Language switch' }, [
    el('button', {
      type: 'button',
      className: `lang-btn ${lang === 'om' ? 'active' : ''}`,
      textContent: 'OM',
      title: 'Afaan Oromo',
      onClick: () => setLanguage('om')
    }),
    el('button', {
      type: 'button',
      className: `lang-btn ${lang === 'en' ? 'active' : ''}`,
      textContent: 'EN',
      title: 'English',
      onClick: () => setLanguage('en')
    })
  ]);

  const handleLogout = async () => {
    await logoutUser();
    window.location.href = 'index.html';
  };

  const authButtons = user
    ? [
        el('span', { className: 'badge badge-primary hide-mobile', textContent: user.displayName }),
        el('button', {
          type: 'button',
          className: 'btn btn-secondary btn-sm',
          textContent: t('navLogout'),
          onClick: handleLogout
        })
      ]
    : [
        el('a', { href: 'login.html', className: 'btn btn-ghost btn-sm', textContent: t('navLogin') }),
        el('a', { href: 'register.html', className: 'btn btn-primary btn-sm', textContent: t('navRegister') })
      ];

  const drawer = el('div', { className: 'mobile-drawer', id: 'mobile-drawer' }, [
    ...links.map((item) =>
      el('a', {
        href: item.href,
        className: `nav-link ${activePage === item.id ? 'active' : ''}`,
        textContent: item.label
      })
    ),
    ...(user
      ? [
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm mt-1',
            textContent: t('navLogout'),
            onClick: handleLogout
          })
        ]
      : [
          el('a', { href: 'login.html', className: 'btn btn-secondary btn-sm mt-1', textContent: t('navLogin') }),
          el('a', { href: 'register.html', className: 'btn btn-primary btn-sm', textContent: t('navRegister') })
        ])
  ]);

  const toggleBtn = el('button', {
    type: 'button',
    className: 'nav-toggle',
    'aria-label': 'Menu',
    'aria-expanded': 'false',
    textContent: '☰',
    onClick: () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    }
  });

  const bar = el('div', { className: 'container nav-bar' }, [
    el('a', { href: 'index.html', className: 'brand-link' }, [
      el('img', { src: 'assets/images/logo-mark.svg', alt: `${APP_CONFIG.brandName} logo`, width: 34, height: 34 }),
      el('span', { className: 'brand-text-group' }, [
        el('span', { textContent: APP_CONFIG.brandName }),
        el('span', { className: 'brand-sub', textContent: t('brandSub') })
      ])
    ]),
    el('nav', { className: 'nav-links', 'aria-label': 'Primary Navigation' },
      links.map((item) =>
        el('a', {
          href: item.href,
          className: `nav-link ${activePage === item.id ? 'active' : ''}`,
          textContent: item.label
        })
      )
    ),
    el('div', { className: 'nav-actions' }, [
      langSwitch,
      ...authButtons,
      toggleBtn
    ])
  ]);

  host.innerHTML = '';
  host.appendChild(bar);
  host.appendChild(drawer);
}

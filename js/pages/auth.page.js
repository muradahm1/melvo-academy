import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import {
  enterDemoMode,
  getCurrentUser,
  isFirebaseReady,
  loginWithEmail,
  registerWithEmail
} from '../services/auth.service.js';
import { applyTranslations, getLanguage, onLanguageChange } from '../utils/i18n.js';

async function initAuthPage() {
  const existingUser = await getCurrentUser();
  const params = new URLSearchParams(window.location.search);
  const nextUrl = params.get('next') || 'dashboard.html';

  if (existingUser) {
    window.location.replace(nextUrl);
    return;
  }

  const isRegister = document.body.dataset.page === 'register';

  const renderChrome = () => {
    applyTranslations();
    renderNavbar({ activePage: isRegister ? 'register' : 'login', user: null });
    renderFooter();
    renderFirebaseNotice();
  };

  renderChrome();
  onLanguageChange(renderChrome);

  const errorBox = document.getElementById('auth-error');
  const form = document.getElementById('auth-form');
  const submitBtn = document.getElementById('auth-submit-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) errorBox.classList.add('hidden');
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (isRegister) {
          const fullName = document.getElementById('auth-name').value;
          const email = document.getElementById('auth-email').value;
          const password = document.getElementById('auth-password').value;
          await registerWithEmail({ fullName, email, password });
        } else {
          const email = document.getElementById('auth-email').value;
          const password = document.getElementById('auth-password').value;
          await loginWithEmail(email, password);
        }
        window.location.href = nextUrl;
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = err.message;
          errorBox.classList.remove('hidden');
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const demoBtn = document.getElementById('demo-login-btn');
  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      const nameInput = document.getElementById('auth-name');
      enterDemoMode(nameInput ? nameInput.value : '');
      window.location.href = nextUrl;
    });
  }
}

function renderFirebaseNotice() {
  const notice = document.getElementById('firebase-config-notice');
  if (!notice) return;
  if (isFirebaseReady()) {
    notice.classList.add('hidden');
    return;
  }
  const lang = getLanguage();
  notice.classList.remove('hidden');
  notice.textContent =
    lang === 'om'
      ? 'Hubachiisa: Firebase Auth ammayyuu hin qindoofne. Taphachuuf battalumatti "Demo Mode" fayyadami.'
      : 'Note: Firebase Auth config is not set yet. Click Demo Mode below to explore the full MVP immediately.';
}

initAuthPage();

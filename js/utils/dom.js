/**
 * DOM Utilities, Sanitization, Formatting, and Toast Notifications
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined || val === null) continue;
    if (key === 'className') {
      node.className = val;
    } else if (key === 'textContent') {
      node.textContent = val;
    } else if (key.startsWith('on') && typeof val === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (key === 'dataset' && typeof val === 'object') {
      Object.assign(node.dataset, val);
    } else {
      node.setAttribute(key, String(val));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === undefined || child === null) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function showToast(message, variant = 'default') {
  if (typeof document === 'undefined') return;
  let container = document.getElementById('toast-container');
  if (!container) {
    container = el('div', { id: 'toast-container', className: 'toast-container', 'aria-live': 'polite' });
    document.body.appendChild(container);
  }
  const toast = el('div', {
    className: `toast ${variant === 'success' ? 'toast-success' : variant === 'error' ? 'toast-error' : ''}`,
    textContent: message
  });
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3400);
}

export function formatRelativeDate(isoString, lang = 'om') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMins < 1) return lang === 'om' ? 'Amma' : 'Just now';
  if (diffMins < 60) return lang === 'om' ? `Daqiiqaa ${diffMins} dura` : `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return lang === 'om' ? `Sa'aatii ${diffHours} dura` : `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return lang === 'om' ? `Guyyaa ${diffDays} dura` : `${diffDays}d ago`;
}

/**
 * Lightweight browser speech output helper (foundation for future voice practice).
 */
export function speakEnglish(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.88; // Slightly slower for absolute beginners
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

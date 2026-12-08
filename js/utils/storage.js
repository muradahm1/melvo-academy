/**
 * Safe localStorage wrapper that falls back cleanly in restricted contexts or Node tests.
 */
const memoryFallback = new Map();

export function readJson(key, fallback = null) {
  try {
    if (typeof localStorage === 'undefined') {
      return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
    }
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    if (typeof localStorage === 'undefined') {
      memoryFallback.set(key, value);
      return true;
    }
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    if (typeof localStorage === 'undefined') {
      memoryFallback.delete(key);
      return;
    }
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors in private browsing
  }
}

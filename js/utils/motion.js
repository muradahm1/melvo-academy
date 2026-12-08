/**
 * Lightweight 60fps Scroll Choreography & Parallax Engine
 *
 * Performance safeguards:
 * - Animates exclusively GPU-composited properties (`transform`, `opacity`).
 * - Honors `prefers-reduced-motion: reduce` by revealing all content immediately with zero motion.
 * - Uses passive scroll listeners coalesced into a single `requestAnimationFrame`.
 * - Disables scroll parallax on touch/small viewports to prevent mobile stutter.
 * - Exposes a clean `destroy()` handle for full listener & observer teardown.
 */

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isConstrainedDevice() {
  if (typeof window === 'undefined') return true;
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768;
  const lowCpu = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4;
  return Boolean(coarsePointer || smallViewport || lowCpu);
}

export function createScrollChoreographer({ progressSelector = '#scroll-progress-bar' } = {}) {
  const reduced = prefersReducedMotion();
  const constrained = isConstrainedDevice();
  const progressBar = typeof document !== 'undefined' ? document.querySelector(progressSelector) : null;

  let scrollRafId = null;
  let revealObserver = null;
  const parallaxTargets = new Set();

  const revealImmediately = (root = document) => {
    root.querySelectorAll('[data-reveal]').forEach((node) => {
      node.classList.add('is-revealed');
    });
  };

  if (!reduced && typeof IntersectionObserver !== 'undefined') {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
  }

  const observeReveals = (root = document) => {
    if (!root) return;
    if (reduced || !revealObserver) {
      revealImmediately(root);
      return;
    }
    root.querySelectorAll('[data-reveal]').forEach((node) => {
      if (node.classList.contains('is-revealed')) return;
      const delay = node.getAttribute('data-reveal-delay');
      if (delay) {
        node.style.setProperty('--reveal-delay', `${Number(delay)}ms`);
      }
      revealObserver.observe(node);
    });
  };

  const registerParallax = (root = document) => {
    if (!root || reduced || constrained) return;
    root.querySelectorAll('[data-parallax]').forEach((node) => {
      parallaxTargets.add(node);
    });
  };

  const updateScrollEffects = () => {
    scrollRafId = null;

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (!reduced && !constrained && parallaxTargets.size > 0) {
      const vh = window.innerHeight || 800;
      for (const node of parallaxTargets) {
        const rect = node.getBoundingClientRect();
        // Skip off-screen nodes to avoid unnecessary style writes
        if (rect.bottom < -100 || rect.top > vh + 100) continue;
        const speed = Number(node.getAttribute('data-parallax') || 0.08);
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const translateY = Math.max(-28, Math.min(28, centerOffset * speed * -140));
        node.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      }
    }
  };

  const onScroll = () => {
    if (scrollRafId !== null) return;
    scrollRafId = window.requestAnimationFrame(updateScrollEffects);
  };

  if (typeof window !== 'undefined') {
    observeReveals(document);
    registerParallax(document);
    if (!reduced) {
      window.addEventListener('scroll', onScroll, { passive: true });
      updateScrollEffects();
    } else if (progressBar) {
      progressBar.style.transform = 'scaleX(0)';
    }
  }

  return {
    observeReveals,
    registerParallax,
    destroy() {
      if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
      }
      if (scrollRafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(scrollRafId);
        scrollRafId = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', onScroll);
      }
      parallaxTargets.clear();
    }
  };
}

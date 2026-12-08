import { isConstrainedDevice, prefersReducedMotion } from '../utils/motion.js';

const THREE_CDN_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export function shouldEnableWebGL3D({
  reducedMotion = false,
  width = 1280,
  coarsePointer = false,
  cores = 4,
  webglSupported = true
} = {}) {
  if (reducedMotion || coarsePointer || !webglSupported) return false;
  if (width < 768) return false;
  if (cores && cores < 4) return false;
  return true;
}

function hasWebGLSupport() {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Mounts the interactive 3D hero background and card tilt controller.
 * Falls back silently to lightweight layered CSS visuals on mobile, low-power,
 * or `prefers-reduced-motion: reduce` devices.
 */
export function initHero3D({ canvasHost, tiltCard } = {}) {
  const reduced = prefersReducedMotion();
  const constrained = isConstrainedDevice();

  let destroyed = false;
  let tiltCleanup = () => {};
  let webglCleanup = () => {};

  if (!reduced && !constrained && tiltCard) {
    tiltCleanup = attachCardMouseTilt(tiltCard);
  }

  const canRunWebGL =
    canvasHost &&
    shouldEnableWebGL3D({
      reducedMotion: reduced,
      width: typeof window !== 'undefined' ? window.innerWidth : 0,
      coarsePointer: constrained,
      cores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4,
      webglSupported: hasWebGLSupport()
    });

  if (canRunWebGL) {
    const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
    schedule(() => {
      if (destroyed) return;
      mountThreeScene(canvasHost)
        .then((cleanup) => {
          if (destroyed) {
            cleanup();
          } else {
            webglCleanup = cleanup;
          }
        })
        .catch(() => {
          // Keep clean CSS fallback if CDN is blocked/offline
        });
    });
  }

  return {
    destroy() {
      destroyed = true;
      tiltCleanup();
      webglCleanup();
    }
  };
}

function attachCardMouseTilt(card) {
  let targetRx = 0;
  let targetRy = 0;
  let currentRx = 0;
  let currentRy = 0;
  let rafId = null;
  let hovering = false;

  const animateTilt = () => {
    currentRx += (targetRx - currentRx) * 0.12;
    currentRy += (targetRy - currentRy) * 0.12;
    card.style.transform = `perspective(1100px) rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg) translate3d(0, 0, 0)`;

    if (hovering || Math.abs(targetRx - currentRx) > 0.04 || Math.abs(targetRy - currentRy) > 0.04) {
      rafId = window.requestAnimationFrame(animateTilt);
    } else {
      card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      rafId = null;
    }
  };

  const startLoop = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(animateTilt);
    }
  };

  const onPointerMove = (e) => {
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    targetRy = nx * 7.5;
    targetRx = -ny * 7.5;
    hovering = true;
    startLoop();
  };

  const onPointerLeave = () => {
    hovering = false;
    targetRx = 0;
    targetRy = 0;
    startLoop();
  };

  card.addEventListener('pointermove', onPointerMove, { passive: true });
  card.addEventListener('pointerleave', onPointerLeave, { passive: true });

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    card.removeEventListener('pointermove', onPointerMove);
    card.removeEventListener('pointerleave', onPointerLeave);
    card.style.transform = '';
  };
}

async function mountThreeScene(host) {
  const THREE = await import(THREE_CDN_URL);

  const width = host.clientWidth || 520;
  const height = host.clientHeight || 420;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.domElement.className = 'hero-3d-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const rootGroup = new THREE.Group();
  rootGroup.position.set(0.3, 0, 0);
  scene.add(rootGroup);

  // Outer sculpted knowledge wireframe
  const outerGeo = new THREE.IcosahedronGeometry(1.58, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x0f5132,
    wireframe: true,
    transparent: true,
    opacity: 0.24
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  rootGroup.add(outerMesh);

  // Inner faceted accent core
  const innerGeo = new THREE.OctahedronGeometry(0.76, 0);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xd97706,
    wireframe: true,
    transparent: true,
    opacity: 0.36
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  rootGroup.add(innerMesh);

  // Two subtle orbital rings representing bilingual connection (OM <-> EN)
  const ringGeo1 = new THREE.TorusGeometry(2.15, 0.015, 12, 72);
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x0f5132, transparent: true, opacity: 0.28 });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(Math.PI * 0.34, Math.PI * 0.14, 0);
  rootGroup.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(2.45, 0.012, 12, 72);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xd97706, transparent: true, opacity: 0.26 });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.2, 0);
  rootGroup.add(ring2);

  // Lightweight floating particle nodes (36 points only)
  const particleCount = 36;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const theta = (i / particleCount) * Math.PI * 2;
    const radius = 2.0 + (i % 5) * 0.24;
    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = ((i % 7) - 3) * 0.38;
    positions[i * 3 + 2] = Math.sin(theta) * radius * 0.7;
  }
  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pointsMat = new THREE.PointsMaterial({
    color: 0x0f5132,
    size: 0.06,
    transparent: true,
    opacity: 0.48
  });
  const particles = new THREE.Points(pointsGeo, pointsMat);
  rootGroup.add(particles);

  // Interaction state
  let pointerX = 0;
  let pointerY = 0;
  let scrollNorm = 0;
  let isVisible = true;
  let isTabVisible = !document.hidden;
  let rafId = null;
  const startTime = performance.now();

  const onPointerMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  const onScroll = () => {
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 800)));
  };

  const onVisibilityChange = () => {
    isTabVisible = !document.hidden;
    syncLoop();
  };

  const resizeObserver = new ResizeObserver(() => {
    const w = host.clientWidth || 520;
    const h = host.clientHeight || 420;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(host);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      syncLoop();
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(host);

  const renderFrame = (now) => {
    if (!isVisible || !isTabVisible) {
      rafId = null;
      return;
    }

    const elapsed = (now - startTime) * 0.001;
    const targetRotY = pointerX * 0.38 + elapsed * 0.14 + scrollNorm * 0.7;
    const targetRotX = -pointerY * 0.24 + scrollNorm * 0.25;

    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06;
    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;
    rootGroup.position.y = -scrollNorm * 0.45;

    innerMesh.rotation.y = -elapsed * 0.28;
    innerMesh.rotation.x = elapsed * 0.18;
    ring1.rotation.z = elapsed * 0.09;
    ring2.rotation.z = -elapsed * 0.07;

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(renderFrame);
  };

  const syncLoop = () => {
    if (isVisible && isTabVisible && rafId === null) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else if ((!isVisible || !isTabVisible) && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  renderer.domElement.classList.add('is-ready');
  syncLoop();

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibilityChange);

    outerGeo.dispose();
    outerMat.dispose();
    innerGeo.dispose();
    innerMat.dispose();
    ringGeo1.dispose();
    ringMat1.dispose();
    ringGeo2.dispose();
    ringMat2.dispose();
    pointsGeo.dispose();
    pointsMat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

/* ========================================
   SYAKER — ANIMATION LIFECYCLE
   ======================================== */

let initialized = false;

/**
 * Suspend decorative animations outside the viewport.
 * Existing experience and accessibility rules remain authoritative.
 */
function initializeViewportAnimations(): void {
  if (!('IntersectionObserver' in window)) return;

  const targets = new Set<Element>();

  // Observe the stable Identity Core container.
  document.querySelectorAll('.brand-system').forEach(
    element => targets.add(element),
  );

  // Observe stable parents of expanding ping indicators.
  document.querySelectorAll('.animate-ping').forEach(
    element => {
      if (element.parentElement) {
        targets.add(element.parentElement);
      }
    },
  );

  // Pulse indicators animate opacity rather than geometry.
  document.querySelectorAll('.animate-pulse').forEach(
    element => targets.add(element),
  );

  if (targets.size === 0) return;

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        entry.target.toggleAttribute(
          'data-animation-offscreen',
          !entry.isIntersecting,
        );
      }
    },
    {
      root: null,
      rootMargin: '0px',
      threshold: 0,
    },
  );

  targets.forEach(element => observer.observe(element));
}

export function initializeAnimationLifecycle(): void {
  if (initialized) return;

  initialized = true;

  const root = document.documentElement;

  function syncVisibility(): void {
    root.toggleAttribute(
      'data-animations-paused',
      document.hidden,
    );
  }

  document.addEventListener(
    'visibilitychange',
    syncVisibility,
  );

  window.addEventListener(
    'pagehide',
    () => {
      root.setAttribute(
        'data-animations-paused',
        '',
      );
    },
  );

  window.addEventListener(
    'pageshow',
    syncVisibility,
  );

  syncVisibility();
  initializeViewportAnimations();
}

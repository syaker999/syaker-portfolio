/* ========================================
   SYAKER — ANIMATION LIFECYCLE
   ======================================== */

let initialized = false;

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
}

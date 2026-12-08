import {
  beginGridInitializationAudio,
  completeGridInitializationAudio,
  cancelGridInitializationAudio,
  setGridAudioEnabled,
} from './grid-audio';

import {
  getAudioPreferences,
} from './grid-audio-preferences';

const DURATION = 1400;
const FADE_DURATION = 220;

let running = false;
let frameId = 0;
let fadeTimer = 0;
let sequenceId = 0;

function getOverlay(): HTMLElement | null {
  return document.getElementById('grid-initialization');
}

export function isGridInitializing(): boolean {
  return running;
}

export function cancelGridInitialization(): void {
  sequenceId += 1;
  cancelGridInitializationAudio();

  cancelAnimationFrame(frameId);
  window.clearTimeout(fadeTimer);

  running = false;

  const overlay = getOverlay();

  if (!overlay) return;

  overlay.classList.remove('is-active');
  overlay.hidden = true;

  overlay
    .querySelector('[data-grid-init-progress]')
    ?.removeAttribute('data-running');
}

export function playGridInitialization(
  onComplete: () => void,
  allowAudio = false,
): void {
  if (running) return;

  const overlay = getOverlay();

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  const audioPreferences = getAudioPreferences();

  const authorizeAudio =
    allowAudio &&
    audioPreferences.enabled &&
    !document.hidden;

  function completeWithoutAnimation(): void {
    onComplete();

    if (authorizeAudio) {
      void setGridAudioEnabled(true);
    }
  }

  if (!overlay || reducedMotion || document.hidden) {
    completeWithoutAnimation();
    return;
  }

  const status = overlay.querySelector<HTMLElement>(
    '[data-grid-init-status]',
  );

  const progress = overlay.querySelector<HTMLElement>(
    '[data-grid-init-progress]',
  );

  const percent = overlay.querySelector<HTMLElement>(
    '[data-grid-init-percent]',
  );

  if (!status || !progress || !percent) {
    completeWithoutAnimation();
    return;
  }

  cancelGridInitialization();

  const currentSequence = sequenceId;

  running = true;

  if (authorizeAudio) {
    void beginGridInitializationAudio();
  }

  status.textContent = 'ESTABLISHING CONNECTION';
  percent.textContent = '00%';

  progress.removeAttribute('data-running');

  overlay.hidden = false;

  // Establish the initial visual state.
  void overlay.offsetWidth;

  overlay.classList.add('is-active');
  progress.setAttribute('data-running', '');

  const startTime = performance.now();

  function update(now: number): void {
    if (currentSequence !== sequenceId) return;

    const elapsed = now - startTime;

    const value = Math.min(
      100,
      Math.floor((elapsed / DURATION) * 100),
    );

    percent!.textContent =
      `${String(value).padStart(2, '0')}%`;

    if (value < 25) {
      status!.textContent = 'ESTABLISHING CONNECTION';
    } else if (value < 50) {
      status!.textContent = 'LOADING GRID ENVIRONMENT';
    } else if (value < 75) {
      status!.textContent = 'SYNCHRONIZING IDENTITY CORE';
    } else if (value < 100) {
      status!.textContent = 'ACTIVATING EXPERIENCE';
    } else {
      status!.textContent = 'GRID SYNCHRONIZED';
    }

    if (value < 100) {
      frameId = requestAnimationFrame(update);
      return;
    }

    running = false;

    try {
      onComplete();

      completeGridInitializationAudio();
    } finally {
      cancelGridInitializationAudio();
      overlay!.classList.remove('is-active');

      fadeTimer = window.setTimeout(() => {
        if (currentSequence !== sequenceId) return;

        overlay!.hidden = true;
        progress!.removeAttribute('data-running');
      }, FADE_DURATION);
    }
  }

  frameId = requestAnimationFrame(update);
}

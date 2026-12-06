
import {
  playGridInitialization,
  cancelGridInitialization,
  isGridInitializing,
} from './grid-initialization';

export type ExperienceMode = 'professional' | 'grid';

const STORAGE_KEY = 'syaker-experience';
const DEFAULT_MODE: ExperienceMode = 'professional';

function isExperienceMode(
  value: unknown,
): value is ExperienceMode {
  return value === 'professional' || value === 'grid';
}

export function getExperience(): ExperienceMode {
  const mode = document.documentElement.dataset.experience;

  return isExperienceMode(mode) ? mode : DEFAULT_MODE;
}

export function getSavedExperience(): ExperienceMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return isExperienceMode(saved) ? saved : DEFAULT_MODE;
  } catch {
    return DEFAULT_MODE;
  }
}

function syncControls(mode: ExperienceMode): void {
  document
    .querySelectorAll<HTMLButtonElement>(
      '[data-experience-option]',
    )
    .forEach((button) => {
      const active = button.dataset.experienceOption === mode;

      button.setAttribute('aria-pressed', String(active));
    });

  document
    .querySelectorAll<HTMLElement>(
      '[data-experience-status]',
    )
    .forEach((element) => {
      element.textContent =
        mode === 'grid' ? 'GRID ACTIVE' : 'SYSTEM ONLINE';
    });
}

function dispatchExperienceChange(
  mode: ExperienceMode,
  previous: ExperienceMode,
): void {
  if (previous === mode) return;

  window.dispatchEvent(
    new CustomEvent('syaker:experience-change', {
      detail: {
        mode,
        previous,
      },
    }),
  );
}

export function setExperience(mode: ExperienceMode): void {
  if (!isExperienceMode(mode)) return;

  const previous = getExperience();

  document.documentElement.dataset.experience = mode;

  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Continue without persistent storage.
  }

  syncControls(mode);

  dispatchExperienceChange(mode, previous);
}

function requestExperience(
  mode: ExperienceMode,
  allowAudio = false,
): void {
  const current = getExperience();

  // Professional Mode can cancel an active sequence.
  if (mode === 'professional') {
    cancelGridInitialization();

    setExperience('professional');
    return;
  }

  // Ignore repeated Grid Mode selections.
  if (current === 'grid' || isGridInitializing()) {
    return;
  }

  playGridInitialization(() => {
  setExperience('grid');
}, allowAudio);
}

export function initializeExperience(): void {
  function syncGridVisibility(): void {
    document.documentElement.dataset.gridVisibility =
      document.hidden ? 'hidden' : 'visible';
  }

  syncGridVisibility();

  document.addEventListener(
    'visibilitychange',
    syncGridVisibility,
  );

  window.addEventListener(
    'pageshow',
    syncGridVisibility,
  );

  const mode = getSavedExperience();

  document.documentElement.dataset.experience = mode;

  syncControls(mode);

  document
    .querySelectorAll<HTMLButtonElement>(
      '[data-experience-option]',
    )
    .forEach((button) => {
      button.addEventListener('click', (event) => {
  const selected = button.dataset.experienceOption;

  if (isExperienceMode(selected)) {
    requestExperience(
      selected,
      event.isTrusted,
    );
  }
});
    });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) {
      return;
    }

    cancelGridInitialization();

    const previous = getExperience();
    const mode = getSavedExperience();

    document.documentElement.dataset.experience = mode;

    syncControls(mode);

    dispatchExperienceChange(mode, previous);
  });

  // Avoid leaving an initialization overlay active
  // when the visitor switches to another browser tab.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isGridInitializing()) {
      cancelGridInitialization();

      setExperience('grid');
    }
  });

  // Allow the visitor to cancel the cinematic transition.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isGridInitializing()) {
      cancelGridInitialization();
    }
  });

  // Respect motion preferences changed during the sequence.
  window
    .matchMedia('(prefers-reduced-motion: reduce)')
    .addEventListener('change', (event) => {
      if (event.matches && isGridInitializing()) {
        cancelGridInitialization();

        setExperience('grid');
      }
    });
}

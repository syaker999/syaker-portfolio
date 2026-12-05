export type ExperienceMode = 'professional' | 'grid';

const STORAGE_KEY = 'syaker-experience';
const DEFAULT_MODE: ExperienceMode = 'professional';

function isExperienceMode(value: unknown): value is ExperienceMode {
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
    .querySelectorAll<HTMLButtonElement>('[data-experience-option]')
    .forEach((button) => {
      const active = button.dataset.experienceOption === mode;

      button.setAttribute('aria-pressed', String(active));
    });

  document
    .querySelectorAll<HTMLElement>('[data-experience-status]')
    .forEach((element) => {
      element.textContent =
        mode === 'grid' ? 'GRID ACTIVE' : 'SYSTEM ONLINE';
    });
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

  if (previous !== mode) {
    window.dispatchEvent(
      new CustomEvent('syaker:experience-change', {
        detail: {
          mode,
          previous,
        },
      }),
    );
  }
}

export function initializeExperience(): void {
  const mode = getSavedExperience();

  document.documentElement.dataset.experience = mode;

  syncControls(mode);

  document
    .querySelectorAll<HTMLButtonElement>('[data-experience-option]')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.dataset.experienceOption;

        if (isExperienceMode(selected)) {
          setExperience(selected);
        }
      });
    });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;

    const previous = getExperience();
    const mode = getSavedExperience();

    document.documentElement.dataset.experience = mode;

    syncControls(mode);

    if (previous !== mode) {
      window.dispatchEvent(
        new CustomEvent('syaker:experience-change', {
          detail: {
            mode,
            previous,
          },
        }),
      );
    }
  });
}


/* ========================================
   SYAKER — GRID AUDIO PREFERENCES
   ======================================== */

export interface GridAudioPreferences {
  enabled: boolean;
  effects: boolean;
  ambient: boolean;
  volume: number;
}

const STORAGE_KEY = 'syaker-grid-audio';

export const DEFAULT_AUDIO_PREFERENCES:
  Readonly<GridAudioPreferences> = Object.freeze({
    enabled: false,
    effects: true,
    ambient: false,
    volume: 0.25,
  });

function normalizePreferences(
  value: unknown,
): GridAudioPreferences {
  const defaults = DEFAULT_AUDIO_PREFERENCES;

  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return { ...defaults };
  }

  const data = value as Record<string, unknown>;

  return {
    enabled:
      typeof data.enabled === 'boolean'
        ? data.enabled
        : defaults.enabled,

    effects:
      typeof data.effects === 'boolean'
        ? data.effects
        : defaults.effects,

    ambient:
      typeof data.ambient === 'boolean'
        ? data.ambient
        : defaults.ambient,

    volume:
      typeof data.volume === 'number' &&
      Number.isFinite(data.volume)
        ? Math.max(0, Math.min(1, data.volume))
        : defaults.volume,
  };
}

/* Load persisted preferences */

function loadPreferences(): GridAudioPreferences {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return { ...DEFAULT_AUDIO_PREFERENCES };
    }

    return normalizePreferences(JSON.parse(stored));
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES };
  }
}

let preferences: GridAudioPreferences =
  loadPreferences();

/* Public preference API */

export function getAudioPreferences():
  GridAudioPreferences {
  return { ...preferences };
}

function notifyPreferencesChange(): void {
  window.dispatchEvent(
    new CustomEvent(
      'syaker:audio-preferences-change',
      {
        detail: getAudioPreferences(),
      },
    ),
  );
}

export function updateAudioPreferences(
  updates: Partial<GridAudioPreferences>,
): GridAudioPreferences {
  preferences = normalizePreferences({
    ...preferences,
    ...updates,
  });

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(preferences),
    );
  } catch {
    // Continue using in-memory preferences.
  }

  notifyPreferencesChange();

  return getAudioPreferences();
}

/* Restore factory defaults */

export function resetAudioPreferences():
  GridAudioPreferences {
  preferences = {
    ...DEFAULT_AUDIO_PREFERENCES,
  };

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Continue without persistent storage.
  }

  notifyPreferencesChange();

  return getAudioPreferences();
}

/* Synchronize preferences across browser tabs */

let initialized = false;

export function initializeAudioPreferences(): void {
  if (initialized) return;

  initialized = true;

  window.addEventListener('storage', (event) => {
    if (
      event.key !== STORAGE_KEY &&
      event.key !== null
    ) {
      return;
    }

    preferences = loadPreferences();

    notifyPreferencesChange();
  });
}

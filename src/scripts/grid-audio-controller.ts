
/* ========================================
   SYAKER — GRID AUDIO CONTROLLER
   ======================================== */

import {
  initializeGridAudio,
  getGridAudioState,
  setGridAudioEnabled,
  setGridAudioVolume,
  setGridSoundEffects,
  setGridAmbientEnabled,
  playGridSound,
} from './grid-audio';

import {
  initializeAudioPreferences,
  getAudioPreferences,
  updateAudioPreferences,
} from './grid-audio-preferences';

export function initializeGridAudioController(): void {
  const root = document.getElementById('grid-audio');

  if (!root || root.dataset.initialized === 'true') {
    return;
  }

  const panel = document.getElementById(
    'grid-audio-panel',
  );

  const launcher = root.querySelector<HTMLButtonElement>(
    '[data-audio-launcher]',
  );

  const closeButton = root.querySelector<HTMLButtonElement>(
    '[data-audio-close]',
  );

  const enableButton = root.querySelector<HTMLButtonElement>(
    '[data-audio-enable]',
  );

  const effectsInput = root.querySelector<HTMLInputElement>(
    '[data-audio-effects]',
  );

  const ambientInput = root.querySelector<HTMLInputElement>(
    '[data-audio-ambient]',
  );

  const volumeInput = root.querySelector<HTMLInputElement>(
    '[data-audio-volume]',
  );

  const volumeValue = root.querySelector<HTMLOutputElement>(
    '[data-audio-volume-value]',
  );

  const testButton = root.querySelector<HTMLButtonElement>(
    '[data-audio-test]',
  );

  const status = root.querySelector<HTMLElement>(
    '[data-audio-status]',
  );

  if (
    !panel ||
    !launcher ||
    !closeButton ||
    !enableButton ||
    !effectsInput ||
    !ambientInput ||
    !volumeInput ||
    !volumeValue ||
    !testButton ||
    !status
  ) {
    return;
  }

  root.dataset.initialized = 'true';

  initializeGridAudio();
  initializeAudioPreferences();

  let pending = false;
  let requestId = 0;
  let failed = false;

  function isGridMode(): boolean {
    return (
      document.documentElement.dataset.experience === 'grid'
    );
  }

  /* Synchronize interface state */

  function syncInterface(): void {
    const preferences = getAudioPreferences();
    const state = getGridAudioState();

    const active =
      state.enabled &&
      state.contextState === 'running' &&
      isGridMode() &&
      !document.hidden;

    root!.dataset.audioActive = String(active);

    enableButton!.setAttribute(
      'aria-pressed',
      String(state.enabled && isGridMode()),
    );

    const interrupted =
      state.enabled &&
      state.contextState !== 'running';

    enableButton!.textContent = pending
      ? 'WAIT'
      : interrupted
        ? 'RETRY'
        : state.enabled
          ? 'ON'
          : 'OFF';

    enableButton!.setAttribute(
      'aria-label',
      pending
        ? 'Cancel audio activation'
        : interrupted
          ? 'Retry audio connection'
          : state.enabled
            ? 'Disable Grid audio'
            : 'Enable Grid audio',
    );

    enableButton!.disabled = !state.available;

    effectsInput!.checked = preferences.effects;

    ambientInput!.checked = preferences.ambient;
    ambientInput!.disabled = !state.available;

    root!.dataset.ambientActive = String(
      active &&
      state.ambientPlaying &&
      preferences.volume > 0
    );

    const percent = Math.round(
      preferences.volume * 100,
    );

    volumeInput!.value = String(percent);
    volumeValue!.textContent = `${percent}%`;

    testButton!.disabled =
      !active ||
      !preferences.effects ||
      preferences.volume === 0;

    if (!state.available) {
      status!.textContent = 'UNAVAILABLE';
    } else if (pending) {
      status!.textContent = 'CONNECTING';
    } else if (failed) {
      status!.textContent = 'RETRY REQUIRED';
    } else if (active) {
      status!.textContent = 'ONLINE';
    } else if (state.enabled) {
      status!.textContent = 'PAUSED';
    } else if (preferences.enabled) {
      status!.textContent = 'READY TO ENABLE';
    } else {
      status!.textContent = 'STANDBY';
    }
  }

  /* Apply saved preferences without autoplay */

  function applyPreferences(): void {
    const preferences = getAudioPreferences();

    if (!preferences.enabled) {
      void setGridAudioEnabled(false);
    }

    setGridAudioVolume(preferences.volume);
    setGridSoundEffects(preferences.effects);
    setGridAmbientEnabled(preferences.ambient);

    if (!preferences.enabled) {
      requestId++;
      pending = false;
    }

    syncInterface();
  }

  /* Panel controls */

  function openPanel(): void {
    if (!isGridMode()) return;

    panel!.hidden = false;

    window.dispatchEvent(
      new CustomEvent('syaker:panel-open', {
        detail: { panel: 'audio' },
      }),
    );

    launcher!.setAttribute(
      'aria-expanded',
      'true',
    );

    launcher!.setAttribute(
      'aria-label',
      'Close Grid audio settings',
    );

    playGridSound('open');

    closeButton!.focus({
      preventScroll: true,
    });
  }

  function closePanel(
    restoreFocus = true,
    sound = true,
  ): void {
    if (panel!.hidden) return;

    if (sound) {
      playGridSound('close');
    }

    panel!.hidden = true;

    launcher!.setAttribute(
      'aria-expanded',
      'false',
    );

    launcher!.setAttribute(
      'aria-label',
      'Open Grid audio settings',
    );

    if (restoreFocus && isGridMode()) {
      launcher!.focus({
        preventScroll: true,
      });
    }
  }

  // Coordinate floating panels on smaller screens.
  const compactPanels = window.matchMedia(
    '(max-width: 1024px)',
  );

  window.addEventListener(
    'syaker:panel-open',
    (event) => {
      const openedPanel = (
        event as CustomEvent<{ panel: string }>
      ).detail?.panel;

      if (
        compactPanels.matches &&
        openedPanel === 'terminal' &&
        !panel.hidden
      ) {
        // Close settings without interrupting audio.
        closePanel(false, false);
      }
    },
  );

  compactPanels.addEventListener('change', () => {
    if (!compactPanels.matches || panel.hidden) {
      return;
    }

    const terminalWindow =
      document.getElementById('terminal-window');

    if (terminalWindow && !terminalWindow.hidden) {
      const hadFocus = panel.contains(
        document.activeElement,
      );

      closePanel(hadFocus, false);
    }
  });

  launcher.addEventListener('click', () => {
    if (panel.hidden) {
      openPanel();
    } else {
      closePanel();
    }
  });

  closeButton.addEventListener('click', () => {
    closePanel();
  });

  /* Master audio toggle */

  enableButton.addEventListener(
    'click',
    async (event) => {
      if (!event.isTrusted || !isGridMode()) {
        return;
      }

      const request = ++requestId;

      failed = false;

      const state = getGridAudioState();

      if (
        pending ||
        (
          state.enabled &&
          state.contextState === 'running'
        )
      ) {
        pending = false;

        void setGridAudioEnabled(false);

        updateAudioPreferences({
          enabled: false,
        });

        syncInterface();

        return;
      }

      pending = true;

      syncInterface();

      const activated =
        await setGridAudioEnabled(true);

      if (request !== requestId) return;

      pending = false;

      if (
        !activated ||
        !isGridMode() ||
        document.hidden
      ) {
        failed = true;

        void setGridAudioEnabled(false);

        syncInterface();

        return;
      }

      updateAudioPreferences({
        enabled: true,
      });

      playGridSound('synchronized');

      syncInterface();
    },
  );

  /* Sound effects preference */

  effectsInput.addEventListener('change', () => {
    updateAudioPreferences({
      effects: effectsInput.checked,
    });

    if (effectsInput.checked) {
      playGridSound('click');
    }
  });

  /* Ambient soundtrack preference */

  ambientInput.addEventListener('change', (event) => {
    if (!event.isTrusted || !isGridMode()) {
      syncInterface();
      return;
    }

    updateAudioPreferences({
      ambient: ambientInput.checked,
    });
  });

  /* Volume preference */

  volumeInput.addEventListener('input', () => {
    const value = Number(volumeInput.value) / 100;

    updateAudioPreferences({
      volume: value,
    });
  });

  /* Audio test */

  testButton.addEventListener('click', () => {
    playGridSound('success');
  });

  /* Keyboard accessibility */

  root.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      !panel.hidden
    ) {
      event.preventDefault();
      event.stopPropagation();

      closePanel();
    }
  });

  /* Preference synchronization */

  window.addEventListener(
    'syaker:audio-preferences-change',
    applyPreferences,
  );

  window.addEventListener(
    'syaker:audio-state-change',
    syncInterface,
  );

  /* Experience lifecycle */

  window.addEventListener(
    'syaker:experience-change',
    () => {
      if (!isGridMode()) {
        requestId++;
        pending = false;
        failed = false;

        const hadFocus = root.contains(
          document.activeElement,
        );

        void setGridAudioEnabled(false);

        closePanel(false, false);

        if (hadFocus) {
          const buttons = document.querySelectorAll<
            HTMLButtonElement
          >('[data-experience-option="professional"]');

          const visibleButton = Array.from(buttons)
            .find((button) => {
              return button.getClientRects().length > 0;
            });

          visibleButton?.focus({
            preventScroll: true,
          });
        }
      }

      syncInterface();
    },
  );

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && pending) {
        requestId++;
        pending = false;

        void setGridAudioEnabled(false);
      }

      syncInterface();
    },
  );

  window.addEventListener('pagehide', () => {
    requestId++;
    pending = false;

    void setGridAudioEnabled(false);
  });

  window.addEventListener('pageshow', () => {
    syncInterface();
  });

  /* Initial state — never autoplay */

  applyPreferences();
  syncInterface();
}

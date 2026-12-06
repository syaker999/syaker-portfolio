/* ========================================
   SYAKER — GRID HUD CONTROLLER
   ======================================== */

import { getExperience } from './experience';
import { getGridAudioState } from './grid-audio';
import {
  getAudioPreferences,
} from './grid-audio-preferences';

const SECTORS = [
  { id: 'home', name: 'HOME' },
  { id: 'about', name: 'ABOUT' },
  { id: 'experience', name: 'EXPERIENCE' },
  { id: 'skills', name: 'SKILLS' },
  { id: 'projects', name: 'PROJECTS' },
  { id: 'credentials', name: 'CREDENTIALS' },
  { id: 'contact', name: 'CONTACT' },
] as const;

export function initializeGridHUD(): void {
  const root = document.getElementById('grid-hud');

  if (!root || root.dataset.initialized === 'true') {
    return;
  }

  const sectorNumber = root.querySelector<HTMLElement>(
    '[data-hud-sector-number]',
  );

  const sectorTotal = root.querySelector<HTMLElement>(
    '[data-hud-sector-total]',
  );

  const sectorName = root.querySelector<HTMLElement>(
    '[data-hud-sector-name]',
  );

  const audioStatus = root.querySelector<HTMLElement>(
    '[data-hud-audio]',
  );

  const segments = Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-hud-segment]',
    ),
  );

  if (
    !sectorNumber ||
    !sectorTotal ||
    !sectorName ||
    !audioStatus ||
    segments.length !== SECTORS.length
  ) {
    return;
  }

  const sections = SECTORS.map((sector) =>
    document.getElementById(sector.id),
  );

  if (sections.some((section) => !section)) {
    return;
  }

  root.dataset.initialized = 'true';

  let currentSector = -1;
  let frameId = 0;

  sectorTotal.textContent = String(
    SECTORS.length,
  ).padStart(2, '0');

  function isActive(): boolean {
    return (
      getExperience() === 'grid' &&
      !document.hidden
    );
  }

  /* Render current sector */

  function renderSector(index: number): void {
    if (index === currentSector) return;

    const sector = SECTORS[index];

    if (!sector) return;

    currentSector = index;

    sectorNumber!.textContent = String(
      index + 1,
    ).padStart(2, '0');

    sectorName!.textContent = sector.name;

    root!.dataset.sector = sector.id;

    segments.forEach((segment, position) => {
      segment.classList.toggle(
        'is-current',
        position === index,
      );

      segment.classList.toggle(
        'is-passed',
        position < index,
      );
    });
  }

  /* Determine the active viewport sector */

  function detectSector(): void {
    frameId = 0;

    if (!isActive()) return;

    const viewportHeight = window.innerHeight;

    const activationLine = Math.min(
      260,
      Math.max(100, viewportHeight * 0.3),
    );

    let index = 0;

    for (
      let position = 0;
      position < sections.length;
      position++
    ) {
      const section = sections[position];

      if (!section) continue;

      const bounds = section.getBoundingClientRect();

      if (bounds.top <= activationLine) {
        index = position;
      }
    }

    // Ensure the final sector is selected at page bottom.
    const scrollingElement = document.scrollingElement;

    if (scrollingElement) {
      const remaining =
        scrollingElement.scrollHeight -
        scrollingElement.clientHeight -
        scrollingElement.scrollTop;

      if (
        scrollingElement.scrollHeight >
          scrollingElement.clientHeight &&
        remaining <= 4
      ) {
        index = SECTORS.length - 1;
      }
    }

    renderSector(index);
  }

  /* Batch viewport updates */

  function scheduleUpdate(): void {
    if (!isActive() || frameId !== 0) return;

    frameId = window.requestAnimationFrame(
      detectSector,
    );
  }

  function cancelUpdate(): void {
    if (frameId === 0) return;

    window.cancelAnimationFrame(frameId);

    frameId = 0;
  }

  /* Synchronize actual audio runtime */

  function syncAudioStatus(): void {
    const state = getGridAudioState();
    const preferences = getAudioPreferences();

    let status = 'STANDBY';

    if (!state.available) {
      status = 'UNAVAILABLE';
    } else if (state.enabled) {
      status =
        isActive() &&
        state.contextState === 'running'
          ? 'ONLINE'
          : 'PAUSED';
    } else if (preferences.enabled) {
      status = 'READY';
    }

    if (audioStatus!.textContent !== status) {
      audioStatus!.textContent = status;
    }
  }

  /* Experience and visibility lifecycle */

  function syncLifecycle(): void {
    if (isActive()) {
      scheduleUpdate();
    } else {
      cancelUpdate();
    }

    syncAudioStatus();
  }

  window.addEventListener(
    'scroll',
    scheduleUpdate,
    { passive: true },
  );

  window.addEventListener(
    'resize',
    scheduleUpdate,
    { passive: true },
  );

  window.addEventListener(
    'hashchange',
    scheduleUpdate,
  );

  window.addEventListener(
    'syaker:experience-change',
    syncLifecycle,
  );

  window.addEventListener(
    'syaker:audio-state-change',
    syncAudioStatus,
  );

  window.addEventListener(
    'syaker:audio-preferences-change',
    syncAudioStatus,
  );

  document.addEventListener(
    'visibilitychange',
    syncLifecycle,
  );

  window.addEventListener(
    'pagehide',
    cancelUpdate,
  );

  window.addEventListener(
    'pageshow',
    syncLifecycle,
  );

  // Handle content height changes, including skill filters.
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(
      scheduleUpdate,
    );

    sections.forEach((section) => {
      if (section) observer.observe(section);
    });
  }

  // Initial state, including saved GRID mode.
  syncLifecycle();
}

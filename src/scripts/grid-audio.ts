
/* ========================================
   SYAKER — GRID AUDIO ENGINE
   ======================================== */

import {
  startGridAmbient,
  stopGridAmbient,
  isGridAmbientPlaying,
} from './grid-ambient';

export type GridSound =
  | 'click'
  | 'open'
  | 'close'
  | 'success'
  | 'error'
  | 'command'
  | 'initialize'
  | 'synchronized';

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;

let enabled = false;
let effectsEnabled = true;
let ambientEnabled = false;
let volume = 0.25;

let activationRequest = 0;
let initializationAudio = false;

const activeOscillators = new Set<OscillatorNode>();

function isGridMode(): boolean {
  return document.documentElement.dataset.experience === 'grid';
}

function canPlay(): boolean {
  return (
    enabled &&
    (isGridMode() || initializationAudio) &&
    !document.hidden &&
    audioContext?.state === 'running'
  );
}

/* Audio context initialization */

export async function unlockGridAudio(): Promise<boolean> {
  if (
    (!isGridMode() && !initializationAudio) ||
    document.hidden
  ) {
    return false;
  }

  let candidate: AudioContext | null = null;
  let candidateGain: GainNode | null = null;

  try {
    if (
      !audioContext ||
      audioContext.state === 'closed' ||
      !masterGain
    ) {
      candidate = new AudioContext();
      candidateGain = candidate.createGain();

      candidateGain.gain.value = 0;
      candidateGain.connect(candidate.destination);

      const context = candidate;

      context.addEventListener('statechange', () => {
        if (audioContext !== context) return;

        if (context.state !== 'running') {
          stopGridSounds();
          stopGridAmbient(true);
        }

        if (context.state === 'closed') {
          enabled = false;
          activationRequest++;

          masterGain?.disconnect();

          audioContext = null;
          masterGain = null;

          notifyAudioStateChange();
          return;
        }

        syncMasterGain();
        syncAmbientPlayback();

        notifyAudioStateChange();
      });

      audioContext = candidate;
      masterGain = candidateGain;

      candidate = null;
      candidateGain = null;
    }

    const context = audioContext;

    // Request resume even if a previous suspension
    // has not yet completed.
    await context.resume();

    if (
      audioContext !== context ||
      (!isGridMode() && !initializationAudio) ||
      document.hidden
    ) {
      return false;
    }

    return context.state === 'running';
  } catch {
    candidateGain?.disconnect();

    if (candidate && candidate.state !== 'closed') {
      try {
        await candidate.close();
      } catch {
        // Context cleanup may be unavailable.
      }
    }

    return false;
  }
}

/* Runtime state notification */

function notifyAudioStateChange(): void {
  window.dispatchEvent(
    new Event('syaker:audio-state-change'),
  );
}

/* Idle AudioContext suspension */

function suspendIdleAudioContext(): void {
  const context = audioContext;

  if (!context || context.state === 'closed') {
    return;
  }

  // Keep the existing context available for reuse.
  // Do not delay trusted activation with a pending
  // suspension promise.
  void context.suspend().catch(() => {
    // Audio is already muted and voices stopped.
    // Suspension may be unavailable in some browsers.
  });
}

/* Master output */

function syncMasterGain(): void {
  if (!audioContext || !masterGain) return;

  const now = audioContext.currentTime;

  masterGain.gain.cancelScheduledValues(now);

  masterGain.gain.setValueAtTime(
    canPlay() ? volume : 0,
    now,
  );
}

/* Ambient playback authorization */

function syncAmbientPlayback(
  immediate = true,
): void {
  const allowed =
    canPlay() &&
    isGridMode() &&
    !initializationAudio &&
    ambientEnabled &&
    volume > 0;

  if (!allowed || !audioContext || !masterGain) {
    const forceStop =
      !canPlay() ||
      !isGridMode() ||
      initializationAudio ||
      volume === 0;

    stopGridAmbient(immediate || forceStop);
    return;
  }

  try {
    startGridAmbient(audioContext, masterGain);
  } catch {
    stopGridAmbient(true);
  }
}

export function setGridAmbientEnabled(
  value: boolean,
): void {
  if (ambientEnabled === value) {
    if (value && !isGridAmbientPlaying()) {
      syncAmbientPlayback(false);
    }

    return;
  }

  ambientEnabled = value;

  syncAmbientPlayback(false);
}

export function stopGridSounds(): void {
  for (const oscillator of activeOscillators) {
    try {
      oscillator.stop();
    } catch {
      // Oscillator may have already stopped.
    }
  }

  activeOscillators.clear();
}

export async function setGridAudioEnabled(
  value: boolean,
): Promise<boolean> {
  const request = ++activationRequest;

  if (!value) {
    enabled = false;
    initializationAudio = false;

    syncMasterGain();
    stopGridSounds();
    stopGridAmbient(true);

    suspendIdleAudioContext();

    notifyAudioStateChange();

    return false;
  }

  const unlocked = await unlockGridAudio();

  if (request !== activationRequest) {
    return false;
  }

  enabled =
  unlocked &&
  (isGridMode() || initializationAudio) &&
  !document.hidden;

  syncMasterGain();
  syncAmbientPlayback();

  notifyAudioStateChange();

  return enabled;
}

export function setGridAudioVolume(value: number): void {
  if (!Number.isFinite(value)) return;

  const nextVolume = Math.max(
    0,
    Math.min(1, value),
  );

  if (volume === nextVolume) return;

  volume = nextVolume;

  syncMasterGain();
  syncAmbientPlayback(false);
}

export function setGridSoundEffects(value: boolean): void {
  effectsEnabled = value;

  if (!value) {
    stopGridSounds();
  }
}

export function getGridAudioState() {
  return {
    enabled,
    effectsEnabled,
    ambientEnabled,
    ambientPlaying: isGridAmbientPlaying(),
    volume,
    available: typeof AudioContext !== 'undefined',
    contextState: audioContext?.state ?? 'inactive',
  };
}

/* Synthetic tone generator */

function playTone(
  frequency: number,
  endFrequency: number,
  duration: number,
  amplitude: number,
  type: OscillatorType = 'sine',
  delay = 0,
): void {
  if (!canPlay() || !effectsEnabled || volume === 0) {
    return;
  }

  if (!audioContext || !masterGain) return;
  if (activeOscillators.size >= 24) return;

  const context = audioContext;

  let oscillator: OscillatorNode | null = null;
  let envelope: GainNode | null = null;

  try {
    oscillator = context.createOscillator();
    envelope = context.createGain();

    const start = context.currentTime + delay;
    const end = start + duration;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      start,
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      endFrequency,
      end,
    );

    envelope.gain.setValueAtTime(0.0001, start);

    envelope.gain.exponentialRampToValueAtTime(
      amplitude,
      start + Math.min(0.015, duration / 4),
    );

    envelope.gain.exponentialRampToValueAtTime(
      0.0001,
      end,
    );

    oscillator.connect(envelope);
    envelope.connect(masterGain);

    activeOscillators.add(oscillator);

    const voice = oscillator;
    const voiceEnvelope = envelope;

    oscillator.onended = () => {
      activeOscillators.delete(voice);

      voice.disconnect();
      voiceEnvelope.disconnect();
    };

    oscillator.start(start);
    oscillator.stop(end + 0.01);
  } catch {
    if (oscillator) {
      activeOscillators.delete(oscillator);
      oscillator.onended = null;

      try {
        oscillator.stop();
      } catch {
        // Oscillator may not have started.
      }

      oscillator.disconnect();
    }

    envelope?.disconnect();
  }
}


/* Original system sound presets */

export function playGridSound(sound: GridSound): void {
  if (!canPlay() || !effectsEnabled) return;
  if (
  !isGridMode() &&
  sound !== 'initialize'
) {
  return;
}

  switch (sound) {
    case 'click':
      playTone(820, 540, 0.065, 0.12);
      break;

    case 'open':
      playTone(240, 480, 0.16, 0.13, 'triangle');
      playTone(480, 720, 0.12, 0.08, 'sine', 0.07);
      break;

    case 'close':
      playTone(520, 180, 0.18, 0.12, 'triangle');
      break;

    case 'success':
      playTone(440, 660, 0.12, 0.12);
      playTone(660, 880, 0.18, 0.10, 'sine', 0.10);
      break;

    case 'error':
      playTone(180, 110, 0.18, 0.15, 'triangle');
      playTone(140, 80, 0.14, 0.10, 'sine', 0.12);
      break;

    case 'command':
      playTone(620, 420, 0.055, 0.08);
      break;

    case 'initialize':
      playTone(90, 240, 0.8, 0.10, 'triangle');
      playTone(180, 480, 0.65, 0.08, 'sine', 0.2);
      break;

    case 'synchronized':
      playTone(330, 440, 0.20, 0.10);
      playTone(440, 660, 0.25, 0.10, 'sine', 0.10);
      playTone(660, 880, 0.35, 0.08, 'sine', 0.20);
      break;
  }
}

/* Cinematic initialization audio */

export async function beginGridInitializationAudio():
  Promise<void> {
  if (isGridMode() || document.hidden) return;

  initializationAudio = true;

  const activated = await setGridAudioEnabled(true);

  if (
    !activated ||
    !initializationAudio ||
    document.hidden
  ) {
    return;
  }

  playGridSound('initialize');
}

export function completeGridInitializationAudio(): void {
  if (!initializationAudio) return;

  initializationAudio = false;

  // Preserve valid pending activation after entering GRID.
  // Cancellation, visibility changes and master OFF
  // still invalidate outstanding requests.

  stopGridSounds();

  if (!isGridMode() || document.hidden) {
    void setGridAudioEnabled(false);
    return;
  }

  syncMasterGain();

  playGridSound('synchronized');

  syncAmbientPlayback();

  notifyAudioStateChange();
}

export function cancelGridInitializationAudio(): void {
  if (!initializationAudio) return;

  initializationAudio = false;

  void setGridAudioEnabled(false);
}

/* Experience lifecycle */

let initialized = false;

export function initializeGridAudio(): void {
  if (initialized) return;

  initialized = true;

  window.addEventListener(
    'syaker:experience-change',
    () => {
      if (!isGridMode()) {
        void setGridAudioEnabled(false);
      } else {
        syncMasterGain();
        syncAmbientPlayback();
      }
    },
  );

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        cancelGridInitializationAudio();

        activationRequest++;
        stopGridSounds();

        syncMasterGain();
        stopGridAmbient(true);

        suspendIdleAudioContext();

        notifyAudioStateChange();
        return;
      }

      // Restore only previously authorized GRID audio.
      // Never create a context or activate saved
      // preferences automatically.
      const context = audioContext;

      if (
        !enabled ||
        !isGridMode() ||
        !context ||
        context.state === 'closed'
      ) {
        syncMasterGain();
        syncAmbientPlayback();
        notifyAudioStateChange();
        return;
      }

      const request = activationRequest;

      // Request resume even when suspension is pending.
      void context.resume()
        .then(() => {
          if (
            request !== activationRequest ||
            audioContext !== context ||
            !enabled ||
            !isGridMode() ||
            document.hidden
          ) {
            return;
          }

          syncMasterGain();
          syncAmbientPlayback();

          notifyAudioStateChange();
        })
        .catch(() => {
          // Keep authorization intact so the user
          // can retry through the existing controls.
          if (
            request === activationRequest &&
            audioContext === context
          ) {
            notifyAudioStateChange();
          }
        });
    },
  );

  window.addEventListener('pagehide', () => {
    void setGridAudioEnabled(false);
  });
}

/* ========================================
   SYAKER — ORIGINAL AMBIENT SOUNDTRACK
   Beyond the Grid
   ======================================== */

export const AMBIENT_TRACK = Object.freeze({
  title: 'Beyond the Grid',
  artist: 'SYAKER',
  bpm: 80,
  key: 'D minor',
  duration: 48,
});

const BEAT = 60 / AMBIENT_TRACK.bpm;
const STEP = BEAT / 2;
const STEPS_PER_CHORD = 32;
const TOTAL_STEPS = 128;

const LOOKAHEAD_MS = 100;
const SCHEDULE_AHEAD = 0.25;
const MAX_VOICES = 48;

const CHORDS = [
  {
    bass: 38,
    pad: [50, 53, 57, 60, 64],
    arp: [62, 69, 65, 72, 64, 69, 65, 69],
  },
  {
    bass: 34,
    pad: [46, 50, 53, 57],
    arp: [65, 69, 62, 70, 65, 69, 62, 69],
  },
  {
    bass: 31,
    pad: [43, 50, 53, 57, 58],
    arp: [67, 74, 70, 77, 69, 74, 70, 74],
  },
  {
    bass: 33,
    pad: [45, 50, 52, 57],
    arp: [64, 69, 62, 76, 64, 69, 62, 69],
  },
] as const;

interface AmbientVoice {
  oscillator: OscillatorNode;
  envelope: GainNode;
  filter: BiquadFilterNode;
}

interface AmbientSession {
  context: AudioContext;
  gain: GainNode;
  voices: Set<AmbientVoice>;
  timer: number;
  cleanupTimer: number;
  step: number;
  nextTime: number;
}

let session: AmbientSession | null = null;
let retiringSession: AmbientSession | null = null;

function midiToFrequency(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

/* Individual synthesized voice */

function playVoice(
  current: AmbientSession,
  note: number,
  start: number,
  duration: number,
  amplitude: number,
  type: OscillatorType,
  attack: number,
  release: number,
  cutoff: number,
): void {
  if (current.voices.size >= MAX_VOICES) return;

  const context = current.context;

  let oscillator: OscillatorNode | null = null;
  let envelope: GainNode | null = null;
  let filter: BiquadFilterNode | null = null;
  let voice: AmbientVoice | null = null;

  try {
    oscillator = context.createOscillator();
    envelope = context.createGain();
    filter = context.createBiquadFilter();

    const end = start + duration;
    const attackEnd =
      start + Math.min(attack, duration * 0.4);

    const releaseStart = Math.max(
      attackEnd,
      end - release,
    );

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      midiToFrequency(note),
      start,
    );

    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.4;

    envelope.gain.setValueAtTime(0, start);

    envelope.gain.linearRampToValueAtTime(
      amplitude,
      attackEnd,
    );

    envelope.gain.setValueAtTime(
      amplitude,
      releaseStart,
    );

    envelope.gain.linearRampToValueAtTime(
      0,
      end,
    );

    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(current.gain);

    const activeVoice: AmbientVoice = {
      oscillator,
      envelope,
      filter,
    };

    voice = activeVoice;

    current.voices.add(activeVoice);

    oscillator.onended = () => {
      current.voices.delete(activeVoice);

      activeVoice.oscillator.disconnect();
      activeVoice.filter.disconnect();
      activeVoice.envelope.disconnect();
    };

    oscillator.start(start);
    oscillator.stop(end + 0.02);
  } catch (error) {
    if (voice) {
      current.voices.delete(voice);
    }

    if (oscillator) {
      oscillator.onended = null;

      try {
        oscillator.stop();
      } catch {
        // Oscillator may not have started.
      }

      oscillator.disconnect();
    }

    filter?.disconnect();
    envelope?.disconnect();

    // Allow the scheduler to terminate the failed session.
    throw error;
  }
}

/* Original musical arrangement */

function scheduleStep(
  current: AmbientSession,
  step: number,
  time: number,
): void {
  const chordIndex = Math.floor(
    step / STEPS_PER_CHORD,
  );

  const chord = CHORDS[chordIndex];

  const localStep = step % STEPS_PER_CHORD;

  /* Layer 01 — Atmospheric pads */

  if (localStep === 0) {
    for (const note of chord.pad) {
      playVoice(
        current,
        note,
        time,
        12.4,
        0.022,
        'triangle',
        1.8,
        2.4,
        850,
      );
    }
  }

  /* Layer 02 — Deep bass */

  if (localStep % 8 === 0) {
    playVoice(
      current,
      chord.bass,
      time,
      BEAT * 3.8,
      0.12,
      'sine',
      0.15,
      0.65,
      220,
    );
  }

  /* Layer 03 — Digital arpeggio */

  if (localStep % 2 === 0) {
    const index = Math.floor(localStep / 2)
      % chord.arp.length;

    playVoice(
      current,
      chord.arp[index],
      time,
      0.65,
      0.035,
      'sine',
      0.035,
      0.42,
      1800,
    );
  }

  /* Layer 04 — Rhythmic energy pulse */

  if (localStep % 4 === 0) {
    playVoice(
      current,
      chord.bass - 12,
      time,
      0.22,
      0.065,
      'sine',
      0.025,
      0.18,
      160,
    );
  }
}

/* Unexpected playback termination */

function terminateAmbientSession(): void {
  stopGridAmbient(true);

  window.dispatchEvent(
    new Event('syaker:audio-state-change'),
  );
}

/* Bounded lookahead scheduler */

function schedule(current: AmbientSession): void {
  if (session !== current) return;

  if (
    current.context.state !== 'running' ||
    document.hidden
  ) {
    terminateAmbientSession();
    return;
  }

  const now = current.context.currentTime;

  // Never replay a backlog of missed notes.
  if (current.nextTime < now) {
    current.nextTime = now + 0.05;
  }

  let scheduled = 0;

  while (
    current.nextTime < now + SCHEDULE_AHEAD &&
    scheduled < 8
  ) {
    scheduleStep(
      current,
      current.step,
      current.nextTime,
    );

    current.step =
      (current.step + 1) % TOTAL_STEPS;

    current.nextTime += STEP;
    scheduled++;
  }
}

/* Resource cleanup */

function disposeSession(
  current: AmbientSession,
): void {
  window.clearInterval(current.timer);
  window.clearTimeout(current.cleanupTimer);

  for (const voice of current.voices) {
    voice.oscillator.onended = null;

    try {
      voice.oscillator.stop();
    } catch {
      // Voice may have already ended.
    }

    voice.oscillator.disconnect();
    voice.filter.disconnect();
    voice.envelope.disconnect();
  }

  current.voices.clear();
  current.gain.disconnect();

  if (retiringSession === current) {
    retiringSession = null;
  }
}

/* Public ambient playback API */

export function isGridAmbientPlaying(): boolean {
  return session !== null;
}

export function startGridAmbient(
  context: AudioContext,
  destination: AudioNode,
): boolean {
  if (
    context.state !== 'running' ||
    document.hidden
  ) {
    return false;
  }

  if (session) {
    if (session.context === context) return true;

    stopGridAmbient(true);
  }

  if (retiringSession) {
    disposeSession(retiringSession);
  }

  const gain = context.createGain();
  const now = context.currentTime;

  gain.gain.setValueAtTime(0, now);

  gain.gain.linearRampToValueAtTime(
    0.65,
    now + 1.8,
  );

  gain.connect(destination);

  const current: AmbientSession = {
    context,
    gain,
    voices: new Set(),
    timer: 0,
    cleanupTimer: 0,
    step: 0,
    nextTime: now + 0.05,
  };

  session = current;

  try {
    schedule(current);

    if (session !== current) {
      return false;
    }

    current.timer = window.setInterval(() => {
      if (session !== current) return;

      try {
        schedule(current);
      } catch {
        terminateAmbientSession();
      }
    }, LOOKAHEAD_MS);

    return true;
  } catch {
    terminateAmbientSession();
    return false;
  }
}

export function stopGridAmbient(
  immediate = false,
): void {
  if (immediate && retiringSession) {
    disposeSession(retiringSession);
  }

  const current = session;

  if (!current) return;

  session = null;

  window.clearInterval(current.timer);

  if (
    immediate ||
    current.context.state !== 'running'
  ) {
    disposeSession(current);
    return;
  }

  if (retiringSession) {
    disposeSession(retiringSession);
  }

  retiringSession = current;

  const now = current.context.currentTime;

  const parameter = current.gain.gain;

  try {
    if (
      typeof parameter.cancelAndHoldAtTime === 'function'
    ) {
      parameter.cancelAndHoldAtTime(now);
    } else {
      const currentValue = parameter.value;

      parameter.cancelScheduledValues(now);
      parameter.setValueAtTime(currentValue, now);
    }

    parameter.linearRampToValueAtTime(
      0,
      now + 0.45,
    );

    current.cleanupTimer = window.setTimeout(
      () => disposeSession(current),
      500,
    );
  } catch {
    disposeSession(current);
  }
}

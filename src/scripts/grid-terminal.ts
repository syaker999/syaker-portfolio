
import { getExperience } from './experience';
import {
  playGridSound,
  type GridSound,
} from './grid-audio';

import {
  TERMINAL_PROMPT,
  terminalCommands,
  terminalSections,
  terminalWelcome,
  getHelpOutput,
  getIdentityOutput,
  getAboutOutput,
  getSkillsOutput,
  getProjectsOutput,
  getExperienceOutput,
  getCredentialsOutput,
  getContactOutput,
  getStatusOutput,
  getSectionsOutput,
  getRestrictedOutput,
  getTronOutput,
  type TerminalLine,
} from '../data/terminal';

const MAX_HISTORY = 100;
const MAX_OUTPUT_LINES = 600;
const MAX_COMMAND_LENGTH = 256;

export function initializeGridTerminal(): void {
  const root = document.getElementById('grid-terminal');
  const launcher = document.getElementById('terminal-launcher');
  const terminalWindow = document.getElementById('terminal-window');
  const minimizeButton = document.getElementById('terminal-minimize');
  const closeButton = document.getElementById('terminal-close');
  const output = document.getElementById('terminal-output');

  const form =
    document.querySelector<HTMLFormElement>('#terminal-form');

  const input =
    document.querySelector<HTMLInputElement>('#terminal-input');

  if (
    !root ||
    !launcher ||
    !terminalWindow ||
    !minimizeButton ||
    !closeButton ||
    !output ||
    !form ||
    !input
  ) {
    return;
  }

  // Prevent duplicate event listeners.
  if (root.dataset.initialized === 'true') return;

  root.dataset.initialized = 'true';

  const history: string[] = [];

  let historyIndex = 0;
  let historyDraft = '';
  let isOpen = false;

  const availableCommands = terminalCommands
    .filter((command) => !command.hidden)
    .map((command) => command.name);

  function scrollToBottom(): void {
    output!.scrollTop = output!.scrollHeight;
  }

  const mobileViewport = window.matchMedia(
    '(max-width: 1024px) and (pointer: coarse)',
  );

  let viewportFrame = 0;

  function resetTerminalViewport(): void {
    window.cancelAnimationFrame(viewportFrame);
    viewportFrame = 0;

    delete root!.dataset.viewportAdjusted;
    delete root!.dataset.compactViewport;

    root!.style.removeProperty(
      '--terminal-keyboard-offset',
    );

    root!.style.removeProperty(
      '--terminal-viewport-height',
    );
  }

  function syncTerminalViewport(): void {
    viewportFrame = 0;

    const viewport = window.visualViewport;

    if (
      !isOpen ||
      !mobileViewport.matches ||
      !viewport ||
      Math.abs(viewport.scale - 1) > 0.01
    ) {
      resetTerminalViewport();
      return;
    }

    const keyboardOffset = Math.max(
      0,
      window.innerHeight -
        viewport.height -
        viewport.offsetTop,
    );

    root!.dataset.viewportAdjusted = 'true';

    root!.dataset.compactViewport =
      viewport.height < 420 ? 'true' : 'false';

    root!.style.setProperty(
      '--terminal-keyboard-offset',
      `${Math.round(keyboardOffset)}px`,
    );

    root!.style.setProperty(
      '--terminal-viewport-height',
      `${Math.floor(viewport.height)}px`,
    );
  }

  function queueTerminalViewport(): void {
    if (!isOpen || viewportFrame) return;

    viewportFrame = window.requestAnimationFrame(
      syncTerminalViewport,
    );
  }

  function appendLine(
    text: string,
    tone = 'normal',
  ): void {
    const line = document.createElement('div');

    line.className = 'terminal-line';
    line.dataset.tone = tone;

    // Never interpret visitor input as HTML.
    line.textContent = text || '\u00a0';

    output!.appendChild(line);

    while (output!.childElementCount > MAX_OUTPUT_LINES) {
      output!.firstElementChild?.remove();
    }
  }

  function appendLines(lines: TerminalLine[]): void {
    for (const line of lines) {
      appendLine(line.text, line.tone ?? 'normal');
    }

    scrollToBottom();
  }

  function resetTerminal(): void {
    output!.replaceChildren();

    history.length = 0;
    historyIndex = 0;
    historyDraft = '';

    input!.value = '';

    appendLines(terminalWelcome);
  }

  function openTerminal(): void {
  if (getExperience() !== 'grid' || isOpen) return;

  root!.hidden = false;
  terminalWindow!.hidden = false;
  launcher!.hidden = true;

  launcher!.setAttribute('aria-expanded', 'true');

  isOpen = true;

  window.dispatchEvent(
    new CustomEvent('syaker:panel-open', {
      detail: { panel: 'terminal' },
    }),
  );

  playGridSound('open');

  queueTerminalViewport();

  input!.focus({ preventScroll: true });

  scrollToBottom();
}

  function closeTerminal(
  restoreFocus = true,
  sound = true,
): void {
  const wasOpen = isOpen;

  terminalWindow!.hidden = true;
  launcher!.hidden = false;

  launcher!.setAttribute('aria-expanded', 'false');

  isOpen = false;

  resetTerminalViewport();

  if (wasOpen && sound) {
    playGridSound('close');
  }

  if (
    restoreFocus &&
    getExperience() === 'grid'
  ) {
    launcher!.focus({ preventScroll: true });
  }
}


  function syncExperience(): void {
    const gridMode = getExperience() === 'grid';

    if (!gridMode) {
      const hadFocus = root!.contains(
        document.activeElement,
      );

      closeTerminal(false, false);
      root!.hidden = true;

      if (hadFocus) {
        const controls = document.querySelectorAll<HTMLButtonElement>(
          '[data-experience-option="professional"]',
        );

        const visibleControl = Array.from(controls).find(
          (button) => button.getClientRects().length > 0,
        );

        visibleControl?.focus({ preventScroll: true });
      }

      return;
    }

    root!.hidden = false;
  }

function navigateToSection(section: string): boolean {
  const target = section.toLowerCase().trim();

  const validSection = terminalSections.find(
    (item) => item === target,
  );

  if (!validSection) {
    appendLine(
      `Directory not found: ${section || '(empty)'}`,
      'error',
    );

    appendLine(
      "Type 'ls' to list available sections.",
      'muted',
    );

    return false;
  }

  const element = document.getElementById(validSection);

  if (!element) {
    appendLine(
      'Section unavailable on this page.',
      'warning',
    );

    return false;
  }

  appendLine(
    `Navigating to /${validSection} ...`,
    'success',
  );

  closeTerminal(false, false);

  window.location.hash = validSection;

  element.scrollIntoView({
    behavior: window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
      ? 'instant'
      : 'smooth',
    block: 'start',
  });

  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1');
  }

  element.focus({ preventScroll: true });

  return true;
}


function executeCommand(raw: string): void {
  const commandText = raw
    .trim()
    .slice(0, MAX_COMMAND_LENGTH);

  if (!commandText) return;

  history.push(commandText);

  if (history.length > MAX_HISTORY) {
    history.shift();
  }

  historyIndex = history.length;
  historyDraft = '';

  appendLine(
    `${TERMINAL_PROMPT} ${commandText}`,
    'command',
  );

  const [commandName, ...args] =
    commandText.split(/\s+/);

  const command = commandName.toLowerCase();

  const argument = args.join(' ');
  const normalizedArgument = argument.toLowerCase();

  let sound: GridSound | null = 'command';

  function appendCommandOutput(
    lines: TerminalLine[],
  ): void {
    appendLines(lines);

    if (
      lines.some(
        (line) =>
          line.tone === 'error' ||
          line.tone === 'warning',
      )
    ) {
      sound = 'error';
    }
  }

  try {
    switch (command) {
      case 'help':
        appendCommandOutput(getHelpOutput());
        break;

      case 'whoami':
        appendCommandOutput(getIdentityOutput());
        break;

      case 'about':
        appendCommandOutput(getAboutOutput());
        break;

      case 'skills':
        appendCommandOutput(
          getSkillsOutput(
            normalizedArgument || undefined,
          ),
        );
        break;

      case 'projects':
        appendCommandOutput(
          getProjectsOutput(
            normalizedArgument || undefined,
          ),
        );
        break;

      case 'experience':
        appendCommandOutput(getExperienceOutput());
        break;

      case 'credentials':
        appendCommandOutput(getCredentialsOutput());
        break;

      case 'contact':
        appendCommandOutput(getContactOutput());
        break;

      case 'status':
        appendCommandOutput(getStatusOutput());
        break;

      case 'ls':
        appendCommandOutput(getSectionsOutput());
        break;

      case 'cd':
        sound = navigateToSection(
          normalizedArgument.replace(/^\/+|\/+$/g, ''),
        )
          ? 'success'
          : 'error';
        break;

      case 'clear':
        output!.replaceChildren();
        sound = 'click';
        break;

      case 'history':
        appendLines(
          history.map((item, index) => ({
            text: `${String(index + 1).padStart(3, ' ')}  ${item}`,
          })),
        );
        break;

      case 'date':
        appendLine(new Date().toLocaleString());
        break;

      case 'echo':
        appendLine(argument);
        break;

      case 'exit':
        closeTerminal();

        // Closing already produces its own sound.
        sound = null;
        break;

      case 'sudo':
        appendLines(getRestrictedOutput());
        sound = 'error';
        break;

      case 'tron':
        appendLines(getTronOutput());
        sound = 'synchronized';
        break;

      default:
        appendLine(
          `Command not found: ${command}`,
          'error',
        );

        appendLine(
          "Type 'help' to discover available commands.",
          'muted',
        );

        sound = 'error';
    }
  } catch {
    appendLine(
      'Unable to complete this command.',
      'error',
    );

    sound = 'error';
  }

  if (sound) {
    playGridSound(sound);
  }

  scrollToBottom();
}

  function previousCommand(): void {
    if (historyIndex === history.length) {
      historyDraft = input!.value;
    }

    if (historyIndex > 0) {
      historyIndex--;
      input!.value = history[historyIndex];
    }
  }

  function nextCommand(): void {
    if (historyIndex < history.length) {
      historyIndex++;

      input!.value =
        historyIndex === history.length
          ? historyDraft
          : history[historyIndex];
    }
  }

  function clearTerminalOutput(): void {
    output!.replaceChildren();
    playGridSound('click');
  }

  function completeCommand(): void {
    const value = input!.value.toLowerCase();

    let prefix = value;
    let candidates: string[] = [];
    let commandPrefix = '';

    if (value.startsWith('cd ')) {
      prefix = value.slice(3);

      candidates = [...terminalSections];

      commandPrefix = 'cd ';
    } else if (value.startsWith('skills ')) {
      prefix = value.slice(7);

      candidates = [
        'professional',
        'project',
        'lab',
      ];

      commandPrefix = 'skills ';
    } else if (!value.includes(' ')) {
      candidates = availableCommands;
    } else {
      return;
    }

    const matches = candidates.filter(
      (item) => item.startsWith(prefix),
    );

    if (matches.length === 1) {
      input!.value = commandPrefix + matches[0];
    } else if (matches.length > 1) {
      appendLine(matches.join('  '), 'muted');
      scrollToBottom();
    }
  }

  // Mobile visual viewport lifecycle.
  window.visualViewport?.addEventListener(
    'resize',
    queueTerminalViewport,
  );

  window.visualViewport?.addEventListener(
    'scroll',
    queueTerminalViewport,
  );

  window.addEventListener(
    'resize',
    queueTerminalViewport,
  );

  mobileViewport.addEventListener(
    'change',
    queueTerminalViewport,
  );

  input.addEventListener(
    'focus',
    queueTerminalViewport,
  );

  input.addEventListener(
    'blur',
    queueTerminalViewport,
  );

  // Mobile command controls.
  const mobileControls =
    root.querySelectorAll<HTMLButtonElement>(
      '[data-terminal-action]',
    );

  mobileControls.forEach((button) => {
    // Preserve input focus during pointer interaction.
    button.addEventListener('pointerdown', (event) => {
      if (document.activeElement === input) {
        event.preventDefault();
      }
    });

    button.addEventListener('click', () => {
      if (!isOpen || getExperience() !== 'grid') {
        return;
      }

      switch (button.dataset.terminalAction) {
        case 'previous':
          previousCommand();
          break;

        case 'next':
          nextCommand();
          break;

        case 'complete':
          completeCommand();
          break;

        case 'clear':
          clearTerminalOutput();
          break;

        default:
          return;
      }

      input.focus({ preventScroll: true });
    });
  });

  // Coordinate floating panels on smaller screens.
  const compactPanels = window.matchMedia(
    '(max-width: 1024px)',
  );

  window.addEventListener(
    'syaker:panel-open',
    (event) => {
      const panel = (
        event as CustomEvent<{ panel: string }>
      ).detail?.panel;

      if (
        compactPanels.matches &&
        panel === 'audio' &&
        isOpen
      ) {
        // Minimize without resetting history or output.
        closeTerminal(false, false);
      }
    },
  );

  // Floating launcher.
  launcher.addEventListener('click', openTerminal);

  // Minimize preserves the current session.
  minimizeButton.addEventListener('click', () => {
    closeTerminal();
  });

  // Close ends the current session.
  closeButton.addEventListener('click', () => {
    closeTerminal();
    resetTerminal();
  });

  // Execute submitted commands.
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!isOpen || getExperience() !== 'grid') {
      return;
    }

    const command = input.value;

    input.value = '';

    executeCommand(command);

    if (isOpen) {
      input.focus({ preventScroll: true });
    }
  });

  // Command history and autocompletion.
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      previousCommand();
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      nextCommand();
    }

    if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      input.value.trim()
    ) {
      const previousValue = input.value;

      completeCommand();

      // Preserve normal keyboard navigation when
      // completion does not change the input.
      if (input.value !== previousValue) {
        event.preventDefault();
      }
    }

    if (
  event.ctrlKey &&
  event.key.toLowerCase() === 'l'
) {
  event.preventDefault();

  clearTerminalOutput();
}
  });

  // Global keyboard controls.
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.isComposing) {
      return;
    }

    if (getExperience() !== 'grid') return;

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();

      closeTerminal();

      return;
    }

    const target = event.target;

    if (
      target instanceof HTMLElement &&
      (
        target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(
          target.tagName,
        )
      )
    ) {
      return;
    }

    if (
      event.altKey &&
      event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      event.code === 'KeyT'
    ) {
      event.preventDefault();

      if (isOpen) {
        closeTerminal();
      } else {
        openTerminal();
      }
    }
  });

  // React to Professional / Grid mode changes.
  window.addEventListener(
    'syaker:experience-change',
    syncExperience,
  );

  // Restore the correct launcher visibility on load.
  syncExperience();
}

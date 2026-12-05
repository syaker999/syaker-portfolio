
import { getExperience } from './experience';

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
    if (getExperience() !== 'grid') return;

    root!.hidden = false;
    terminalWindow!.hidden = false;
    launcher!.hidden = true;

    launcher!.setAttribute('aria-expanded', 'true');

    isOpen = true;

    input!.focus({ preventScroll: true });

    scrollToBottom();
  }

  function closeTerminal(
    restoreFocus = true,
  ): void {
    terminalWindow!.hidden = true;
    launcher!.hidden = false;

    launcher!.setAttribute('aria-expanded', 'false');

    isOpen = false;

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

      closeTerminal(false);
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

  function navigateToSection(section: string): void {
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

      return;
    }

    const element = document.getElementById(validSection);

    if (!element) {
      appendLine(
        'Section unavailable on this page.',
        'warning',
      );

      return;
    }

    appendLine(
      `Navigating to /${validSection} ...`,
      'success',
    );

    closeTerminal(false);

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

    try {
      switch (command) {
        case 'help':
          appendLines(getHelpOutput());
          break;

        case 'whoami':
          appendLines(getIdentityOutput());
          break;

        case 'about':
          appendLines(getAboutOutput());
          break;

        case 'skills':
          appendLines(
            getSkillsOutput(
              normalizedArgument || undefined,
            ),
          );
          break;

        case 'projects':
          appendLines(
            getProjectsOutput(
              normalizedArgument || undefined,
            ),
          );
          break;

        case 'experience':
          appendLines(getExperienceOutput());
          break;

        case 'credentials':
          appendLines(getCredentialsOutput());
          break;

        case 'contact':
          appendLines(getContactOutput());
          break;

        case 'status':
          appendLines(getStatusOutput());
          break;

        case 'ls':
          appendLines(getSectionsOutput());
          break;

        case 'cd':
          navigateToSection(
            normalizedArgument.replace(/^\/+|\/+$/g, ''),
          );
          break;

        case 'clear':
          output!.replaceChildren();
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
          break;

        case 'sudo':
          appendLines(getRestrictedOutput());
          break;

        case 'tron':
          appendLines(getTronOutput());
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
      }
    } catch {
      appendLine(
        'Unable to complete this command.',
        'error',
      );
    }

    scrollToBottom();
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

      if (historyIndex === history.length) {
        historyDraft = input.value;
      }

      if (historyIndex > 0) {
        historyIndex--;
        input.value = history[historyIndex];
      }
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (historyIndex < history.length) {
        historyIndex++;

        input.value =
          historyIndex === history.length
            ? historyDraft
            : history[historyIndex];
      }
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

      output.replaceChildren();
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

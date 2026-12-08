
import { siteConfig } from './site';
import { skillGroups } from './skills';
import { projects } from './projects';
import { experience } from './experience';
import {
  certifications,
  training,
  education,
} from './credentials';

export const TERMINAL_VERSION = '1.0.0';

export const TERMINAL_PROMPT = 'visitor@syaker:~$';

export type TerminalTone =
  | 'normal'
  | 'success'
  | 'muted'
  | 'warning'
  | 'error'
  | 'accent';

export interface TerminalLine {
  text: string;
  tone?: TerminalTone;
}

export interface TerminalCommand {
  name: string;
  usage: string;
  description: string;
  hidden?: boolean;
}

export const terminalCommands: TerminalCommand[] = [
  {
    name: 'help',
    usage: 'help',
    description: 'Display available commands',
  },
  {
    name: 'whoami',
    usage: 'whoami',
    description: 'Display professional identity',
  },
  {
    name: 'about',
    usage: 'about',
    description: 'Learn about SYAKER',
  },
  {
    name: 'skills',
    usage: 'skills [professional|project|lab]',
    description: 'Explore technical capabilities',
  },
  {
    name: 'projects',
    usage: 'projects [id]',
    description: 'Explore selected projects',
  },
  {
    name: 'experience',
    usage: 'experience',
    description: 'Display professional experience',
  },
  {
    name: 'credentials',
    usage: 'credentials',
    description: 'Display qualifications and training',
  },
  {
    name: 'contact',
    usage: 'contact',
    description: 'Display contact information',
  },
  {
    name: 'status',
    usage: 'status',
    description: 'Display interface status',
  },
  {
    name: 'ls',
    usage: 'ls',
    description: 'List available portfolio sections',
  },
  {
    name: 'cd',
    usage: 'cd <section>',
    description: 'Navigate to a portfolio section',
  },
  {
    name: 'clear',
    usage: 'clear',
    description: 'Clear terminal output',
  },
  {
    name: 'history',
    usage: 'history',
    description: 'Display command history',
  },
  {
    name: 'date',
    usage: 'date',
    description: 'Display local date and time',
  },
  {
    name: 'echo',
    usage: 'echo <text>',
    description: 'Display entered text',
  },
  {
    name: 'exit',
    usage: 'exit',
    description: 'Close the terminal',
  },
  {
    name: 'sudo',
    usage: 'sudo',
    description: 'Restricted command',
    hidden: true,
  },
  {
    name: 'tron',
    usage: 'tron',
    description: 'Hidden Grid protocol',
    hidden: true,
  },
];

export const terminalSections = [
  'home',
  'about',
  'experience',
  'skills',
  'projects',
  'credentials',
  'contact',
] as const;

export const terminalWelcome: TerminalLine[] = [
  {
    text: `SYAKER GRID TERMINAL [v${TERMINAL_VERSION}]`,
    tone: 'accent',
  },
  { text: '' },
  {
    text: 'Connection established.',
    tone: 'success',
  },
  {
    text: 'Access level: PUBLIC',
    tone: 'muted',
  },
  {
    text: 'Environment: GRID',
    tone: 'muted',
  },
  {
    text: 'Session: READ-ONLY SIMULATION',
    tone: 'muted',
  },
  { text: '' },
  {
    text: "Type 'help' to discover available commands.",
  },
];

function heading(text: string): TerminalLine {
  return { text, tone: 'accent' };
}

function muted(text: string): TerminalLine {
  return { text, tone: 'muted' };
}

function error(text: string): TerminalLine {
  return { text, tone: 'error' };
}

function blank(): TerminalLine {
  return { text: '' };
}

export function getHelpOutput(): TerminalLine[] {
  return [
    heading('AVAILABLE COMMANDS'),
    blank(),
    ...terminalCommands
      .filter((command) => !command.hidden)
      .flatMap((command): TerminalLine[] => [
        heading(command.usage),
        muted(`  ${command.description}`),
      ]),
    blank(),
    muted('Use Up / Down for command history.'),
    muted('Use Tab for command completion.'),
  ];
}

export function getIdentityOutput(): TerminalLine[] {
  return [
    heading('IDENTITY PROFILE'),
    blank(),
    { text: `Name     : ${siteConfig.fullName}` },
    { text: `Alias    : ${siteConfig.name}` },
    { text: `Role     : ${siteConfig.role}` },
    { text: `Location : ${siteConfig.location}` },
    { text: 'Identity : Engineer / Developer / Builder' },
    blank(),
    heading(siteConfig.tagline),
  ];
}

export function getAboutOutput(): TerminalLine[] {
  return [
    heading('ABOUT SYAKER'),
    blank(),
    { text: siteConfig.description },
    blank(),
    heading(siteConfig.tagline),
    muted(siteConfig.url),
  ];
}

export function getSkillsOutput(
  filter?: string,
): TerminalLine[] {
  const validFilters = ['professional', 'project', 'lab'];

  if (filter && !validFilters.includes(filter)) {
    return [
      error(`Unknown skill filter: ${filter}`),
      muted('Usage: skills [professional|project|lab]'),
    ];
  }

  const output: TerminalLine[] = [
    heading('TECHNICAL CAPABILITIES'),
    blank(),
  ];

  let count = 0;

  for (const group of skillGroups) {
    const skills = group.skills.filter(
      (skill) => !filter || skill.level === filter,
    );

    if (!skills.length) continue;

    count += skills.length;

    output.push(
      heading(`[${group.id}] ${group.title}`),
    );

    for (const skill of skills) {
      output.push({
        text: `  ${skill.name} [${skill.level.toUpperCase()}]`,
      });
    }

    output.push(blank());
  }

  output.push(
    muted(`Total skills displayed: ${count}`),
  );

  return output;
}

export function getProjectsOutput(
  identifier?: string,
): TerminalLine[] {
  if (identifier) {
    const project = projects.find(
      (item) =>
        item.id === identifier.padStart(2, '0') ||
        item.slug === identifier,
    );

    if (!project) {
      return [
        error(`Project not found: ${identifier}`),
        muted("Type 'projects' to list available projects."),
      ];
    }

    return [
      heading(`[${project.id}] ${project.title}`),
      muted(`${project.category} | ${project.status}`),
      blank(),
      { text: project.description },
      blank(),
      heading('HIGHLIGHTS'),
      ...project.highlights.map((highlight) => ({
        text: `  - ${highlight}`,
      })),
      blank(),
      heading('TECHNOLOGIES'),
      { text: project.technologies.join(' / ') },
    ];
  }

  return [
    heading('SELECTED PROJECTS'),
    blank(),
    ...projects.flatMap((project): TerminalLine[] => [
      heading(`[${project.id}] ${project.title}`),
      muted(`${project.category} | ${project.status}`),
      { text: project.description },
      blank(),
    ]),
    muted("Use 'projects 01' to inspect a project."),
  ];
}

export function getExperienceOutput(): TerminalLine[] {
  return [
    heading('PROFESSIONAL EXPERIENCE'),
    blank(),
    ...experience.flatMap((item): TerminalLine[] => [
      heading(item.role),
      { text: item.company },
      muted(`${item.period} | ${item.type}`),
      { text: item.description },
      blank(),
    ]),
  ];
}

export function getCredentialsOutput(): TerminalLine[] {
  return [
    heading(`CERTIFICATIONS [${certifications.length}]`),
    blank(),
    ...certifications.flatMap(
      (item): TerminalLine[] => [
        { text: item.title },
        muted(`  ${item.issuer} | ${item.type}`),
      ],
    ),
    blank(),
    heading(`TRAINING [${training.length}]`),
    blank(),
    ...training.flatMap((item): TerminalLine[] => [
      { text: item.title },
      muted(
        `  ${item.issuer} | ${item.type}` +
        (item.date ? ` | ${item.date}` : ''),
      ),
    ]),
    blank(),
    heading(`EDUCATION [${education.length}]`),
    blank(),
    ...education.flatMap((item): TerminalLine[] => [
      { text: item.qualification },
      muted(`  ${item.institution}`),
      muted(`  ${item.period} | CGPA: ${item.cgpa}`),
      blank(),
    ]),
  ];
}

export function getContactOutput(): TerminalLine[] {
  return [
    heading('COMMUNICATION CHANNELS'),
    blank(),
    { text: `Email    : ${siteConfig.email}` },
    { text: `Website  : ${siteConfig.url}` },
    { text: `GitHub   : ${siteConfig.social.github}` },
    { text: `LinkedIn : ${siteConfig.social.linkedin}` },
    { text: `Location : ${siteConfig.location}` },
    blank(),
    heading(siteConfig.tagline),
  ];
}

export function getStatusOutput(): TerminalLine[] {
  return [
    heading('GRID INTERFACE STATUS'),
    blank(),
    { text: 'Interface    : ONLINE', tone: 'success' },
    { text: 'Environment  : GRID' },
    { text: 'Access level : PUBLIC' },
    { text: 'Execution    : SIMULATED' },
    { text: 'Backend      : NOT CONNECTED' },
    { text: 'Shell access : DISABLED' },
    { text: `Version      : ${TERMINAL_VERSION}` },
    { text: `Projects     : ${projects.length}` },
    {
      text: `Skills       : ${skillGroups.reduce(
        (total, group) => total + group.skills.length,
        0,
      )}`,
    },
    blank(),
    muted('All commands execute locally in the browser.'),
  ];
}

export function getSectionsOutput(): TerminalLine[] {
  return [
    heading('PORTFOLIO DIRECTORY'),
    blank(),
    ...terminalSections.map((section): TerminalLine => ({
      text: `${section}/`,
      tone: 'accent',
    })),
    blank(),
    muted("Use 'cd projects' to navigate."),
  ];
}

export function getRestrictedOutput(): TerminalLine[] {
  return [
    error('ACCESS DENIED'),
    muted('Visitor is not authorized for elevated privileges.'),
    muted('This terminal is a read-only portfolio simulation.'),
  ];
}

export function getTronOutput(): TerminalLine[] {
  return [
    heading('================================'),
    heading('       THE GRID IS ALIVE        '),
    heading('================================'),
    blank(),
    { text: 'Greetings, Program.' },
    { text: 'Identity recognized.' },
    {
      text: 'Grid synchronization complete.',
      tone: 'success',
    },
    blank(),
    heading('BUILD. SECURE. AUTOMATE.'),
    muted('End of line.'),
  ];
}

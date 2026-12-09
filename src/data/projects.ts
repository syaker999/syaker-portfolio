
export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  description: string;
  highlights: string[];
  technologies: string[];
  featured: boolean;
  label: string;
}

export const projects: Project[] = [
  {
    id: '01',
    slug: 'meta-telegram-attribution',
    title: 'Meta Ads & Telegram Attribution',
    category: 'Independent Project',
    status: 'Functional Prototype',
    description:
      'A serverless tracking system designed to connect advertising campaigns with Telegram membership attribution.',
    highlights: [
      'Campaign-level landing page and Telegram click tracking.',
      'Unique invitation links for membership attribution.',
      'Centralized tracking dashboard backed by a serverless database.',
      'Protected administrative access using Cloudflare Access.',
    ],
    technologies: [
      'Cloudflare Workers',
      'Cloudflare D1',
      'Cloudflare Access',
      'Telegram Bot API',
      'JavaScript',
      'Carrd',
    ],
    featured: true,
    label: 'PROTOTYPE',
  },
  {
    id: '02',
    slug: 'cyber-attack-simulator',
    title: 'Cyber Attack Simulator',
    category: 'Final Year Project',
    status: 'Academic Prototype',
    description:
      'A controlled cybersecurity simulation platform integrating attack simulation, intrusion detection and security event analysis.',
    highlights: [
      'Python-based graphical user interface.',
      'Controlled attack simulation using Metasploit.',
      'Network intrusion detection using Snort.',
      'Security event analysis and visualization using Splunk.',
    ],
    technologies: [
      'Python',
      'Metasploit',
      'Snort IDS',
      'Splunk',
      'Linux',
    ],
    featured: false,
    label: 'ACADEMIC PROJECT',
  },
  {
    id: '03',
    slug: 'threat-intelligence-automation',
    title: 'Threat Intelligence Automation',
    category: 'Professional Engineering',
    status: 'Professional Experience',
    description:
      'Automated threat intelligence data processing and reporting workflows developed to support security monitoring operations.',
    highlights: [
      'Automated data extraction through REST APIs.',
      'Data cleaning, filtering and transformation.',
      'Security intelligence indexing and analysis.',
      'Scheduled reporting using Python and cron jobs.',
    ],
    technologies: [
      'Python',
      'REST APIs',
      'Elasticsearch',
      'Kibana',
      'Cron Jobs',
      'ETL',
    ],
    featured: false,
    label: 'PROFESSIONAL EXPERIENCE',
  },
  {
    id: '04',
    slug: 'personal-homelab',
    title: 'Personal Homelab',
    category: 'Personal Exploration',
    status: 'Ongoing',
    description:
      'A personal experimentation environment for exploring Linux systems, networking, infrastructure and self-hosted technologies.',
    highlights: [
      'Linux system administration and experimentation.',
      'Repurposing existing computing hardware.',
      'Network and infrastructure exploration.',
      'Continuous hands-on technical learning.',
    ],
    technologies: [
      'Linux',
      'Networking',
      'Bash',
      'Virtualization',
    ],
    featured: false,
    label: 'ONGOING',
  },
  {
    id: '05',
    slug: 'syaker-portfolio',
    title: 'SYAKER Portfolio',
    category: 'Personal Development',
    status: 'Live',
    description:
      'A TRON-inspired professional portfolio combining personal branding, modern web development and modular architecture.',
    highlights: [
      'Component-based static website architecture.',
      'Custom visual identity and animated interface.',
      'Interactive technical capability filtering.',
      'Responsive design and version-controlled development.',
    ],
    technologies: [
      'Astro',
      'Tailwind CSS',
      'TypeScript',
      'JavaScript',
      'Git',
    ],
    featured: false,
    label: 'LIVE',
  },
];

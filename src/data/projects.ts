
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
      'A serverless attribution prototype connecting Meta advertising traffic with Telegram membership activity through tracked invitation links and bot webhook updates.',
    highlights: [
      'Campaign-level landing page and Telegram click tracking.',
      'Unique Telegram invitation links for attribution.',
      'Telegram Bot API membership updates processed through webhooks.',
      'Centralized dashboard backed by Cloudflare D1.',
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
      'A controlled cybersecurity simulation environment integrating attack simulation, network intrusion detection and security event analysis.',
    highlights: [
      'Python-based graphical interface for managing simulations.',
      'Controlled attack simulation using Metasploit.',
      'Network intrusion detection using Snort IDS.',
      'Security event monitoring and analysis using Splunk.',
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
      'Python-powered threat intelligence automation workflows designed to extract, process and organize security data for monitoring and reporting.',
    highlights: [
      'Automated threat intelligence extraction through REST APIs.',
      'Python-based data cleaning, filtering and transformation.',
      'Structured security intelligence for analysis and reporting.',
      'Scheduled ETL and reporting workflows using cron jobs.',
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
      'A personal hands-on experimentation environment for exploring Linux administration, networking, infrastructure and self-hosted technologies.',
    highlights: [
      'Linux system administration and configuration.',
      'Repurposing existing computing hardware.',
      'Practical networking and infrastructure experimentation.',
      'Exploration of virtualization and self-hosted technologies.',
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
      'A custom-built professional portfolio combining a TRON-inspired visual identity, dual browsing experiences and security-conscious web engineering.',
    highlights: [
      'Modular static website architecture built with Astro.',
      'Dual Professional PRO and immersive GRID experiences.',
      'Interactive interfaces, terminal features and custom animations.',
      'Content Security Policy and automated security headers.',
      'Cloudflare Pages deployment with performance-conscious design.',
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

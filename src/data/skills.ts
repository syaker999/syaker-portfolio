export type SkillLevel = 'professional' | 'project' | 'lab';

interface Skill {
  name: string;
  level: SkillLevel;
}

interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: '01',
    title: 'Security Engineering',
    description: 'Enterprise security solutions and operational security.',
    skills: [
      { name: 'Barracuda WAAS', level: 'professional' },
      { name: 'Barracuda ESG', level: 'professional' },
      { name: 'Rapid7 InsightVM', level: 'professional' },
      { name: 'Rapid7 Nexpose', level: 'professional' },
      { name: 'Cyble CTI', level: 'professional' },
      { name: 'WAF Policy Tuning', level: 'professional' },
      { name: 'Vulnerability Management', level: 'professional' },
      { name: 'Threat Intelligence', level: 'professional' },
      { name: 'XM Cyber', level: 'lab' },
      { name: 'Rapid7 InsightIDR', level: 'lab' },
      { name: 'Rapid7 Surface Command', level: 'lab' },
    ],
  },
  {
    id: '02',
    title: 'Infrastructure & Networking',
    description: 'Network services, system administration and connectivity.',
    skills: [
      { name: 'Linux', level: 'professional' },
      { name: 'TCP/IP', level: 'professional' },
      { name: 'DNS', level: 'professional' },
      { name: 'SSL/TLS', level: 'professional' },
      { name: 'Fortinet', level: 'professional' },
      { name: 'Load Balancing', level: 'professional' },
      { name: 'CDN', level: 'professional' },
      { name: 'Firewall Troubleshooting', level: 'professional' },
      { name: 'Virtualization', level: 'lab' },
      { name: 'Homelab Infrastructure', level: 'project' },
    ],
  },
  {
    id: '03',
    title: 'Development & Automation',
    description: 'Practical software solutions and workflow automation.',
    skills: [
      { name: 'Python', level: 'professional' },
      { name: 'REST APIs', level: 'professional' },
      { name: 'Cron Jobs', level: 'professional' },
      { name: 'Bash', level: 'project' },
      { name: 'Git', level: 'project' },
      { name: 'GitHub', level: 'project' },
      { name: 'HTML', level: 'project' },
      { name: 'CSS', level: 'project' },
      { name: 'JavaScript', level: 'project' },
      { name: 'C Programming', level: 'lab' },
    ],
  },
  {
    id: '04',
    title: 'Data & Observability',
    description: 'Security data processing, analysis and visualization.',
    skills: [
      { name: 'Elasticsearch', level: 'professional' },
      { name: 'Kibana', level: 'professional' },
      { name: 'ETL Pipelines', level: 'professional' },
      { name: 'Log Analysis', level: 'professional' },
      { name: 'CSV / Excel Reporting', level: 'professional' },
      { name: 'Splunk', level: 'lab' },
      { name: 'Grafana', level: 'lab' },
    ],
  },
  {
    id: '05',
    title: 'Cloud & Web Technologies',
    description: 'Modern web development and serverless applications.',
    skills: [
      { name: 'Cloudflare Workers', level: 'project' },
      { name: 'Cloudflare D1', level: 'project' },
      { name: 'Cloudflare Access', level: 'project' },
      { name: 'Telegram Bot API', level: 'project' },
      { name: 'Carrd', level: 'project' },
      { name: 'Astro', level: 'project' },
      { name: 'Tailwind CSS', level: 'project' },
      { name: 'Node.js', level: 'project' },
    ],
  },
  {
    id: '06',
    title: 'Security Research & Labs',
    description: 'Controlled security experimentation and continuous learning.',
    skills: [
      { name: 'Kali Linux', level: 'lab' },
      { name: 'Nmap', level: 'lab' },
      { name: 'Metasploit', level: 'lab' },
      { name: 'Snort IDS', level: 'lab' },
      { name: 'Tenable Nessus', level: 'lab' },
      { name: 'Hak5', level: 'professional' },
      { name: 'Socket Programming', level: 'lab' },
      { name: 'Penetration Testing Fundamentals', level: 'lab' },
    ],
  },
];

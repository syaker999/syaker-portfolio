
export interface Credential {
  title: string;
  issuer: string;
  type: string;
  date?: string;
  url?: string;
}

export const certifications: Credential[] = [
  {
    title: 'Technical Sales Professional: Foundation Certification',
    issuer: 'Rapid7 Partner Academy',
    type: 'Technical Sales Certification',
  },
  {
    title: 'InsightVM Product Certification',
    issuer: 'Rapid7 Partner Academy',
    type: 'Product Certification',
  },
  {
    title: 'InsightIDR Product Certification',
    issuer: 'Rapid7 Partner Academy',
    type: 'Product Certification',
  },
  {
    title: 'Surface Command Product Certification',
    issuer: 'Rapid7 Partner Academy',
    type: 'Product Certification',
  },
  {
    title: 'Certified Presales Expert (CPE)',
    issuer: 'XM Cyber',
    type: 'Presales Certification',
  },
  {
    title: 'Google Cybersecurity Professional Certificate',
    issuer: 'Google',
    type: 'Professional Certificate',
  },
];

export const training: Credential[] = [
  {
    title: 'CCNP Enterprise: Advanced Routing',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'March 2024',
  },
  {
    title: 'CyberOps Associate',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'January 2024',
  },
  {
    title: 'CCNA: Enterprise Networking, Security, and Automation',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'August 2023',
  },
  {
    title: 'IoT Fundamentals: Connecting Things',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'May 2023',
  },
  {
    title: 'CCNA: Switching, Routing, and Wireless Essentials',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'March 2023',
  },
  {
    title: 'CCNA: Introduction to Networks',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'August 2022',
  },
  {
    title: 'Introduction to Packet Tracer',
    issuer: 'Cisco Networking Academy',
    type: 'Course Completion',
    date: 'April 2022',
  },
  {
    title: 'CompTIA Network+',
    issuer: 'Technical Training',
    type: 'Training Attendance',
  },
  {
    title: 'SecureKi IPAM',
    issuer: 'SecureKi',
    type: 'Product Training',
    date: 'November 2026',
  },
];

export interface Education {
  qualification: string;
  institution: string;
  period: string;
  cgpa: string;
  description: string;
}

export const education: Education[] = [
  {
    qualification:
      'Bachelor of Computer Science (Hons.) in Computer Networks',
    institution: 'Universiti Teknologi MARA (UiTM)',
    period: 'March 2022 \u2014 June 2024',
    cgpa: '3.34',
    description:
      'Academic foundations in computer networking, cybersecurity, network infrastructure and software development.',
  },
  {
    qualification: 'Diploma in Computer Science',
    institution: 'Universiti Teknologi MARA (UiTM)',
    period: 'July 2019 \u2014 February 2022',
    cgpa: '3.56',
    description:
      'Foundational studies in programming, computer systems, databases and software development.',
  },
];

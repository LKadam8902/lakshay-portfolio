export type StopId =
  | 'home'
  | 'about'
  | 'experience'
  | 'education'
  | 'projects'
  | 'skills'
  | 'gallery'
  | 'contact';

export interface MediaImage {
  src: string;
  caption?: string;
}

export interface StopMeta {
  id: StopId;
  sector: string;
  planetName: string;
  shortLabel: string;
  boardTitle: string;
  accentColor: string;
}

export interface ExperienceItem {
  id: string;
  badge: string;
  company: string;
  role: string;
  dates: string;
  location: string;
  summary: string;
  bullets: string[];
  stack: string[];
  highlightMetric?: string;
  images?: MediaImage[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  liveUrl?: string;
  githubUrl: string;
  highlights: string[];
  images?: MediaImage[];
}

export interface SkillGroup {
  category: string;
  crystalColor: 'cyan' | 'amber' | 'pink' | 'emerald';
  items: {
    name: string;
    context: string;
  }[];
}

export const PROFILE = {
  name: 'Lakshay Kadam',
  monogram: 'LK.',
  role: 'Software developer',
  location: 'Bangalore, India',
  availability: 'Available for interesting problems',
  headline: 'Building systems that matter.',
  tagline:
    "I'm Lakshay, a software developer crafting reliable backend systems and thoughtful AI-powered experiences.",
  portraitUrl: 'https://lakshay-portfolio-alpha.vercel.app/assets/lakshay-kadam.jpeg?v=2',
  email: 'kadamlakshay02@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/lakshay-kadam89' },
    { label: 'GitHub', href: 'https://github.com/LKadam8902/' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/lakshaykadam76/' },
    { label: 'Email', href: 'mailto:kadamlakshay02@gmail.com' },
  ],
  stats: [
    { value: '28', label: 'GITHUB', sub: 'Public repositories' },
    { value: '430+', label: 'LEETCODE & OTHERS', sub: 'Problems solved' },
    { value: '78%', label: 'NL2SQL ACCURACY', sub: 'Across 1,500+ queries' },
    { value: '40%', label: 'COMPLEXITY CUT', sub: 'Clean MVVM refactor' },
  ],
  introHighlights: [
    'Google GenAI & RAG',
    'Multi-Agent Systems',
    'High-Reliability Backends',
  ],
  introHeadline:
    'Turning ambitious ideas into resilient, production-grade software.',
  introParagraphs: [
    'From engineering observability and GenAI-powered NL2SQL workflows at Google to shipping consumer-facing platforms at Bharti Airtel and blockchain-GIS architectures at NITI Aayog — I thrive where hard systems problems meet real-world impact.',
    "Whether it's orchestrating autonomous coding agents with MCP, scaling Spring Boot & FastAPI backends, or untangling messy legacy codebases, I obsess over clean architecture, speed, and craft.",
  ],
  homeBio:
    "I'm Lakshay Kadam, and my hometown is in New Delhi. I did my B.E. in Computer Science & Engineering (CSE) and have worked at companies like Google and Bharti Airtel, as well as the government agency NITI Aayog.",
  interests: [
    'Basketball',
    'Travelling',
    'Listening to music',
    'Watching series',
    'Gym',
  ],
};

export const STOPS: StopMeta[] = [
  {
    id: 'home',
    sector: 'SECTOR 0',
    planetName: 'Home Station',
    shortLabel: 'Home',
    boardTitle: 'HOME STATION',
    accentColor: '#FFB347',
  },
  {
    id: 'about',
    sector: 'SECTOR 1',
    planetName: 'Introduction',
    shortLabel: 'About',
    boardTitle: 'INTRODUCTION',
    accentColor: '#9CC45A',
  },
  {
    id: 'experience',
    sector: 'SECTOR 2',
    planetName: 'Experience',
    shortLabel: 'Work',
    boardTitle: 'EXPERIENCE',
    accentColor: '#E3B04B',
  },
  {
    id: 'education',
    sector: 'SECTOR 3',
    planetName: 'Education',
    shortLabel: 'Edu',
    boardTitle: 'EDUCATION',
    accentColor: '#8E9BD6',
  },
  {
    id: 'projects',
    sector: 'SECTOR 4',
    planetName: 'Projects',
    shortLabel: 'Projects',
    boardTitle: 'PROJECTS',
    accentColor: '#3FA39C',
  },
  {
    id: 'skills',
    sector: 'SECTOR 5',
    planetName: 'Toolkit',
    shortLabel: 'Skills',
    boardTitle: 'TECH TOOLKIT',
    accentColor: '#F4CF57',
  },
  {
    id: 'gallery',
    sector: 'SECTOR 6',
    planetName: 'Gallery',
    shortLabel: 'Gallery',
    boardTitle: 'GALLERY',
    accentColor: '#C2577A',
  },
  {
    id: 'contact',
    sector: 'SECTOR 7',
    planetName: 'Contact',
    shortLabel: 'Contact',
    boardTitle: 'CONTACT',
    accentColor: '#EE8AA8',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'google',
    badge: 'G',
    company: 'Google',
    role: 'Software Application Development Apprentice',
    dates: 'APR 2025 - MAR 2026',
    location: 'Bangalore, Karnataka',
    summary:
      "Building reliability and intelligence into Google's RAG Context Store and NL2SQL services.",
    bullets: [
      'Engineered a proactive diagnostic monitoring service for CRUD failure detection.',
      'Standardized SQL dialects with GenAI and LangChain, reaching 78% accuracy across 1,500+ queries.',
      'Improved production observability with temporary retention storage for service logs.',
    ],
    stack: ['GenAI', 'LangChain', 'RAG', 'NL2SQL', 'Observability', 'Python'],
    highlightMetric: '78% accuracy across 1,500+ queries',
  },
  {
    id: 'airtel',
    badge: 'airtel',
    company: 'Bharti Airtel',
    role: 'Software Engineering Intern',
    dates: 'JAN 2024 - JUL 2024',
    location: 'Gurugram, Haryana',
    summary:
      'Developed “Track It,” a trouble-ticketing platform connecting customers with field engineers.',
    bullets: [
      'Implemented OTP, Google, and Facebook authentication with Firebase.',
      'Helped refactor the codebase to Clean MVVM, cutting complexity by 40%.',
    ],
    stack: ['Kotlin', 'Firebase', 'Clean MVVM', 'Android', 'REST APIs'],
    highlightMetric: '40% complexity reduction',
  },
  {
    id: 'niti-aayog',
    badge: 'NITI',
    company: 'NITI Aayog',
    role: 'Intern',
    dates: 'JUN 2023 - JUL 2023 · 2 MOS',
    location: 'New Delhi, Delhi, India · On-site',
    summary:
      'Proposed a method to digitize the Land Registry system in India through the transparency and security provided by Blockchain technology.',
    bullets: [
      'Designed a blockchain-backed land registry architecture to ensure tamper-evident ownership records.',
      'Integrated geotagging through Geographic Information Systems (GIS) to prevent encroachments and land fraud.',
    ],
    stack: ['Blockchain', 'GIS', 'Geotagging', 'System Design'],
  },
];

export const EDUCATIONS: {
  id: string;
  badge: string;
  dates: string;
  degree: string;
  major: string;
  institution: string;
  location: string;
  scoreLabel: string;
  scoreValue: string;
  scoreSub: string;
  images?: MediaImage[];
}[] = [
  {
    id: 'tiet',
    badge: 'TIET · 2024',
    dates: 'SEP 2020 - JUL 2024',
    degree: 'Bachelor of Engineering',
    major: 'Computer Science & Engineering',
    institution: 'Thapar Institute of Engineering & Technology (TIET), 2024',
    location: 'Patiala, Punjab',
    scoreLabel: 'CGPA',
    scoreValue: '7.71',
    scoreSub: 'Undergraduate Engineering',
  },
  {
    id: 'apeejay',
    badge: 'CBSE',
    dates: 'CLASS XII · SENIOR SECONDARY',
    degree: 'Apeejay School, Panchsheel Park',
    major: 'Physics, Chemistry, Mathematics + Computer Science',
    institution: 'CBSE Board',
    location: 'New Delhi, India',
    scoreLabel: 'SCORE',
    scoreValue: '93.4%',
    scoreSub: 'CBSE Class XII Board',
  },
];

export const GALLERY_IMAGES: MediaImage[] = [
  { src: '/gallery/photo-01.jpeg', caption: 'Gallery · 01' },
  { src: '/gallery/photo-02.jpeg', caption: 'Gallery · 02' },
  { src: '/gallery/photo-03.jpeg', caption: 'Gallery · 03' },
  { src: '/gallery/photo-04.jpeg', caption: 'Gallery · 04' },
  { src: '/gallery/photo-05.jpeg', caption: 'Gallery · 05' },
  { src: '/gallery/photo-06.jpeg', caption: 'Gallery · 06' },
  { src: '/gallery/photo-07.jpeg', caption: 'Gallery · 07' },
  { src: '/gallery/photo-08.jpeg', caption: 'Gallery · 08' },
  { src: '/gallery/photo-09.jpeg', caption: 'Gallery · 09' },
  { src: '/gallery/photo-10.jpeg', caption: 'Gallery · 10' },
  { src: '/gallery/photo-11.jpeg', caption: 'Gallery · 11' },
  { src: '/gallery/photo-12.jpeg', caption: 'Gallery · 12' },
  { src: '/gallery/photo-13.jpeg', caption: 'Gallery · 13' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'buildit-ai',
    title: 'BuildIt AI',
    subtitle: 'Multi-agent Orchestrated Engineering ecosystem',
    description:
      'An autonomous multi-agent engineering studio orchestrating planning, coding, and verification workflows using local and cloud models.',
    stack: ['LangChain', 'MCP', 'Ollama'],
    githubUrl: 'https://github.com/LKadam8902/Project-VWE',
    highlights: [
      'Orchestrates specialized engineering agents over Model Context Protocol (MCP).',
      'Supports local LLM execution via Ollama alongside LangChain agent tooling.',
      'Designed for end-to-end iterative code synthesis and workspace verification.',
    ],
    images: [
      {
        src: 'https://lakshay-portfolio-alpha.vercel.app/assets/buildt-agentic-studio.png',
        caption: 'BuildIt Agentic Studio interface',
      },
    ],
  },
  {
    id: 'workmax',
    title: 'WorkMax',
    subtitle: 'Resource allocation SaaS for modern teams',
    description:
      'Full-stack resource allocation and team scheduling platform built for predictable capacity planning and clean operational workflows.',
    stack: ['Java', 'Spring Boot', 'PostgreSQL'],
    liveUrl: 'https://workmaxone.vercel.app/',
    githubUrl: 'https://github.com/LKadam8902/WorkMaxOne',
    highlights: [
      'Backed by a Spring Boot REST API and relational PostgreSQL schema.',
      'Provides real-time team capacity tracking and allocation management.',
      'Deployed live on Vercel with source code open on GitHub.',
    ],
    images: [
      {
        src: 'https://lakshay-portfolio-alpha.vercel.app/assets/workmax-dashboard.png',
        caption: 'WorkMax dashboard',
      },
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    crystalColor: 'cyan',
    items: [
      { name: 'C/C++', context: 'Systems & competitive programming (430+ solved)' },
      { name: 'Java', context: 'Used in WorkMax & backend services' },
      { name: 'Python', context: 'Used at Google & BuildIt AI' },
      { name: 'SQL', context: 'Used in Google NL2SQL & PostgreSQL' },
      { name: 'Go', context: 'Concurrent backend tooling' },
      { name: 'Kotlin', context: 'Used at Bharti Airtel (Track It)' },
    ],
  },
  {
    category: 'Frameworks & data',
    crystalColor: 'amber',
    items: [
      { name: 'FastAPI', context: 'High-throughput Python APIs' },
      { name: 'Spring Boot', context: 'Used in WorkMax SaaS backend' },
      { name: 'LangChain', context: 'Used at Google (NL2SQL) & BuildIt AI' },
      { name: 'LangGraph', context: 'Stateful agentic workflows' },
      { name: 'Google ADK', context: 'Agent development & orchestration' },
      { name: 'MongoDB', context: 'Document data modeling' },
      { name: 'Firebase', context: 'Used at Bharti Airtel for OTP & OAuth' },
    ],
  },
  {
    category: 'Cloud & tools',
    crystalColor: 'pink',
    items: [
      { name: 'GCP', context: 'Cloud infrastructure & observability' },
      { name: 'Docker', context: 'Containerized deployments' },
      { name: 'Git', context: 'Version control across 28+ repos' },
      { name: 'GitHub', context: 'Open-source & CI workflows' },
      { name: 'OpenAI SDK', context: 'LLM integration & tool calling' },
      { name: 'CrewAI', context: 'Multi-agent collaboration' },
    ],
  },
  {
    category: 'Focus areas',
    crystalColor: 'emerald',
    items: [
      { name: 'RAG Systems', context: "Google's RAG Context Store" },
      { name: 'Generative AI', context: 'Production NL2SQL & agentic apps' },
      { name: 'Agentic Workflows', context: 'BuildIt AI & multi-agent orchestration' },
      { name: 'REST APIs', context: 'Reliable service contracts' },
      { name: 'Clean Architecture', context: '40% complexity cut at Airtel' },
    ],
  },
];

export interface PortfolioTechItem {
  label: string;
}

export interface PortfolioExperienceItem {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean;
  responsibilities: string[];
  summary: string;
}

export interface PortfolioEducationItem {
  id: string;
  degree: string;
  school: string;
  achievements?: string[];
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean;
  expectedGraduationDate?: string;
}

export interface PortfolioCertificationItem {
  name: string;
  issuer?: string;
  year?: string;
  issuedOn?: string;
  description?: string;
  url?: string;
}

export interface PortfolioTechCategory {
  category: string;
  items: PortfolioTechItem[];
}

export interface AboutContent {
  eyebrow: string;
  title: string;
  intro: string;
  skillsHeading: string;
  skillsIntro: string;
  credentialsHeading: string;
  credentialsIntro: string;
  experienceHeading: string;
  educationHeading: string;
  certificationsVisibleCount: number;
  education: PortfolioEducationItem[];
  experience: PortfolioExperienceItem[];
  certifications: PortfolioCertificationItem[];
  techCategories: PortfolioTechCategory[];
}

export const aboutContent: AboutContent = {
  eyebrow: 'About',
  title: 'From mathematics to building software.',
  intro:
    'I studied mathematics at the University of the Philippines Cebu. My software work has included building client features, fixing production issues on a pharmacy learning platform, and monitoring live services.',
  skillsHeading: 'Core stack',
  skillsIntro: 'I build interfaces with React and TypeScript and use Node.js and PostgreSQL for APIs and data.',
  credentialsHeading: 'Certificates',
  credentialsIntro: 'Selected courses and certificates in data science, software development, and project management.',
  experienceHeading: 'Experience',
  educationHeading: 'Education',
  certificationsVisibleCount: 2,

  techCategories: [
    {
      category: 'Core stack',
      items: [
        { label: 'React' },
        { label: 'TypeScript' },
        { label: 'Node.js' },
        { label: 'PostgreSQL' }
      ]
    },
    {
      category: 'Languages',
      items: [
        { label: 'JavaScript' },
        { label: 'SQL' },
        { label: 'Python' }
      ]
    },
    {
      category: 'Frontend and mobile',
      items: [
        { label: 'Next.js' },
        { label: 'React Native' },
        { label: 'Expo' },
        { label: 'Tailwind CSS' },
        { label: 'TanStack Query' }
      ]
    },
    {
      category: 'Backend and data',
      items: [
        { label: 'Express.js' },
        { label: 'REST APIs' },
        { label: 'Supabase' },
        { label: 'Prisma' },
        { label: 'SQLite' }
      ]
    },
    {
      category: 'Testing and delivery',
      items: [
        { label: 'Vitest' },
        { label: 'Git' },
        { label: 'GitHub Actions' },
        { label: 'CI/CD' },
        { label: 'Docker' },
        { label: 'Postman' }
      ]
    },
    {
      category: 'Integrations',
      items: [
        { label: 'Tesseract.js' },
        { label: 'Gemini API' },
        { label: 'PayMongo' },
        { label: 'n8n' },
        { label: 'OpenAI API' },
        { label: 'Groq API' }
      ]
    }
  ],

  education: [
    {
      id: 'edu-up-math',
      degree: 'BS in Mathematics',
      school: 'University of the Philippines Cebu',
      achievements: [
        'College Scholar',
        'DOST Junior Level Science Scholarship (JLSS) Awardee'
      ],
      startDate: '2022-09',
      endDate: '2026-06'
    }
  ],

  experience: [
    {
      id: 'exp-pharmacy-acute-care-software-engineer',
      summary: 'I fixed learning progress and exam access, prevented duplicate certificate records, and built a tool to release course content with rollback.',
      title: 'Software Engineer (Contract)',
      company: 'Pharmacy & Acute Care University — Remote',
      startDate: '2026-02',
      endDate: '2026-08',
      responsibilities: [
        'I fixed progress above 100%, missing required readings, and incorrect FastTrack status. I made five code paths use the same completion check.',
        'I made certificate records safe to retry, added a database rule to prevent duplicates, and supported migration and backfill. The change passed 51 tests, including authorization checks.',
        'I built a tool to release course content from development to production. It checks completeness, takes a snapshot, preserves IDs, applies changes in a transaction, verifies the result, and supports rollback.',
        'I scoped specialty-review exam lookups to the correct enrollment and fixed course-group mapping so other enrollments couldn’t affect access.'
      ]
    },
    {
      id: 'exp-freelance-software-engineer',
      summary: 'I fixed at least a dozen issues that blocked client work and automated release steps, saving about four engineering hours a week.',
      title: 'Freelance Software Engineer',
      company: 'Upwork — Remote',
      startDate: '2025-01',
      endDate: null,
      isCurrent: true,
      responsibilities: [
        'I fixed 12+ production issues that blocked client work, with an average turnaround under 24 hours.',
        'I automated releases, removing 15+ manual steps and saving about four engineering hours a week.',
        'I delivered three client-facing features with React, TypeScript, and Node.js.',
        'I documented REST APIs, cutting contributor onboarding from one week to two days.'
      ]
    },
    {
      id: 'exp-wg-monitoring-engineer',
      summary: 'I escalated 25+ incidents across eight production services and wrote eight recovery runbooks that cut average triage time by 30%.',
      title: 'Software Monitoring Engineer',
      company: "Wind's Gate Philippines — Cebu City",
      startDate: '2025-06',
      endDate: '2026-11',
      responsibilities: [
        'I identified and escalated 25+ incidents across eight production services before they reached users.',
        'I wrote eight recovery runbooks that helped engineers resolve Tier 1 issues without escalation and cut average triage time by 30%.'
      ]
    }
  ],

  certifications: [
    {
      name: 'GCI World April 2026',
      issuer: 'Matsuo-Iwasawa Laboratory, Graduate School of Engineering, The University of Tokyo',
      year: '2026',
      issuedOn: '2026-08-31',
      description: 'I completed the April 2026 course in data science theory and implementation and passed the final assessment.',
      url: '/certificates/gci-world-april-2026.pdf'
    },
    {
      name: 'Amazon Junior Software Developer with Generative AI',
      issuer: 'Amazon',
      year: '2025',
      url: 'https://www.coursera.org/account/accomplishments/specialization/PLMC59Z3XNB9'
    },
    {
      name: 'Agile Project Management',
      issuer: 'Google',
      year: '2025',
      url: 'https://www.coursera.org/account/accomplishments/verify/QYUV5C56WQCV'
    }
  ]
};

export const stackExamples = [
  {
    slug: 'pacu',
    title: 'PACU',
    description: 'React and TypeScript study tools, with Node.js APIs and PostgreSQL for learner progress and certificate records.'
  },
  {
    slug: 'pricecraft',
    title: 'PriceCraft',
    description: 'An offline-capable React and TypeScript pricing calculator with Supabase sync and Vitest coverage for pricing calculations.'
  },
  {
    slug: 'health',
    title: 'HEALTH',
    description: 'A React Native and Expo app that stores care records offline in SQLite and syncs them with a Node.js, Prisma, and PostgreSQL backend.'
  },
  {
    slug: 'rent-n-roll',
    title: 'Rent N Roll',
    description: 'A Next.js rental marketplace with typed Supabase database calls and PayMongo webhooks for payment and deposit updates.'
  },
  {
    slug: 'job-pipeline',
    title: 'Job Pipeline',
    description: 'Seven n8n workflows that rank job listings and use Groq to prepare application drafts for manual review.'
  }
];

import { Job, CandidateApplication } from '../types/career';
import {
  CandidateCompatibilityProfile,
  CompatibilityResult,
  computeApplicationCompatibility,
} from './compatibilityScore';

export interface FreeLearningResource {
  id: string;
  title: string;
  provider: string;
  format: 'Interactive Course' | 'Official Guide' | 'Free Certification' | 'Hands-On Lab' | 'Video Track';
  duration: string;
  url: string;
  cost: '100% Free';
}

export interface AggregatedSkillGap {
  skill: string;
  requiredByJobs: { id: string; title: string; companyName: string }[];
  demandCount: number;
  priority: 'High Impact' | 'Targeted';
  resources: FreeLearningResource[];
}

export interface SavedJobGapComparison {
  job: Job;
  compatibility: CompatibilityResult;
}

export interface SavedJobsProfileAnalysis {
  analyzedJobs: SavedJobGapComparison[];
  averageScore: number;
  totalMissingSkills: number;
  skillGaps: AggregatedSkillGap[];
  matchedSkillsAcrossTop3: string[];
}

interface CatalogEntry {
  keywords: string[];
  resources: Omit<FreeLearningResource, 'id' | 'cost'>[];
}

const FREE_LEARNING_CATALOG: CatalogEntry[] = [
  {
    keywords: ['typescript', 'ts'],
    resources: [
      {
        title: 'TypeScript Handbook & Everyday Types',
        provider: 'TypeScript Docs',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
      },
      {
        title: 'TypeScript Full Course for Beginners',
        provider: 'freeCodeCamp',
        format: 'Video Track',
        duration: '4 hrs',
        url: 'https://www.freecodecamp.org/news/learn-typescript-beginners-guide/',
      },
      {
        title: 'Type Challenges Interactive Exercises',
        provider: 'Microsoft Learn',
        format: 'Interactive Course',
        duration: '2.5 hrs',
        url: 'https://learn.microsoft.com/en-us/training/paths/build-javascript-applications-typescript/',
      },
    ],
  },
  {
    keywords: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs'],
    resources: [
      {
        title: 'Learn React — Interactive Thinking in React',
        provider: 'React Official Docs',
        format: 'Interactive Course',
        duration: '4 hrs',
        url: 'https://react.dev/learn',
      },
      {
        title: 'Front End Development Libraries (React & Redux)',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '10 hrs',
        url: 'https://www.freecodecamp.org/learn/front-end-development-libraries/',
      },
    ],
  },
  {
    keywords: ['node.js', 'nodejs', 'node', 'express', 'rest api', 'restful'],
    resources: [
      {
        title: 'Back End Development and APIs Certification',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '12 hrs',
        url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/',
      },
      {
        title: 'Build Web APIs with Node.js & Express',
        provider: 'Microsoft Learn',
        format: 'Hands-On Lab',
        duration: '3 hrs',
        url: 'https://learn.microsoft.com/en-us/training/paths/build-javascript-applications-nodejs/',
      },
    ],
  },
  {
    keywords: ['postgresql', 'postgres', 'sql', 'mysql', 'database'],
    resources: [
      {
        title: 'SQLBolt — Interactive SQL Lessons & Exercises',
        provider: 'SQLBolt',
        format: 'Interactive Course',
        duration: '3 hrs',
        url: 'https://sqlbolt.com/',
      },
      {
        title: 'PostgreSQL Tutorial — Indexing, Joins & Transactions',
        provider: 'PostgreSQL Tutorial',
        format: 'Official Guide',
        duration: '5 hrs',
        url: 'https://www.postgresqltutorial.com/',
      },
      {
        title: 'Relational Databases Certification',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '10 hrs',
        url: 'https://www.freecodecamp.org/learn/relational-database/',
      },
    ],
  },
  {
    keywords: ['redis', 'cache', 'caching'],
    resources: [
      {
        title: 'RU101: Introduction to Redis Data Structures',
        provider: 'Redis University',
        format: 'Interactive Course',
        duration: '4 hrs',
        url: 'https://redis.io/learn/',
      },
      {
        title: 'Redis Caching Patterns & Pub/Sub Quickstart',
        provider: 'Redis Docs',
        format: 'Hands-On Lab',
        duration: '2 hrs',
        url: 'https://redis.io/docs/latest/develop/',
      },
    ],
  },
  {
    keywords: ['docker', 'container', 'containers'],
    resources: [
      {
        title: 'Docker Getting Started Workshop & Multi-Stage Builds',
        provider: 'Docker Docs',
        format: 'Hands-On Lab',
        duration: '3 hrs',
        url: 'https://docs.docker.com/get-started/',
      },
      {
        title: 'Docker & Kubernetes Practical Guide',
        provider: 'freeCodeCamp',
        format: 'Video Track',
        duration: '4 hrs',
        url: 'https://www.freecodecamp.org/news/the-docker-handbook/',
      },
    ],
  },
  {
    keywords: ['kubernetes', 'k8s'],
    resources: [
      {
        title: 'Learn Kubernetes Basics (Interactive Modules)',
        provider: 'Kubernetes.io',
        format: 'Interactive Course',
        duration: '4 hrs',
        url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
      },
      {
        title: 'Introduction to Kubernetes (LFS158)',
        provider: 'Linux Foundation / edX (Free Audit)',
        format: 'Interactive Course',
        duration: '8 hrs',
        url: 'https://training.linuxfoundation.org/training/introduction-to-kubernetes/',
      },
    ],
  },
  {
    keywords: ['terraform', 'iac', 'infrastructure'],
    resources: [
      {
        title: 'Terraform Get Started Tutorials',
        provider: 'HashiCorp Developer',
        format: 'Hands-On Lab',
        duration: '3 hrs',
        url: 'https://developer.hashicorp.com/terraform/tutorials',
      },
    ],
  },
  {
    keywords: ['aws', 'cloud', 'gcp', 'azure'],
    resources: [
      {
        title: 'AWS Cloud Practitioner Essentials (Free Tier)',
        provider: 'AWS Skill Builder',
        format: 'Interactive Course',
        duration: '6 hrs',
        url: 'https://explore.skillbuilder.aws/learn',
      },
      {
        title: 'Cloud Computing Fundamentals & Architecture',
        provider: 'Microsoft Learn',
        format: 'Interactive Course',
        duration: '4 hrs',
        url: 'https://learn.microsoft.com/en-us/training/azure/',
      },
    ],
  },
  {
    keywords: ['zero-trust', 'security', 'cybersecurity', 'auth'],
    resources: [
      {
        title: 'OWASP Top 10 Web Application Security Guide',
        provider: 'OWASP Foundation',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://owasp.org/www-project-top-ten/',
      },
      {
        title: 'Information Security Certification',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '8 hrs',
        url: 'https://www.freecodecamp.org/learn/information-security/',
      },
    ],
  },
  {
    keywords: ['playwright', 'automated testing', 'api testing', 'postman', 'qa', 'testing'],
    resources: [
      {
        title: 'Playwright End-to-End Testing & Assertions',
        provider: 'Playwright Docs',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://playwright.dev/docs/intro',
      },
      {
        title: 'Quality Assurance & Automated Testing Certification',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '8 hrs',
        url: 'https://www.freecodecamp.org/learn/quality-assurance/',
      },
      {
        title: 'Postman API Fundamentals Student Expert',
        provider: 'Postman Academy',
        format: 'Interactive Course',
        duration: '2.5 hrs',
        url: 'https://academy.postman.com/',
      },
    ],
  },
  {
    keywords: ['ci/cd', 'cicd', 'github actions', 'devops'],
    resources: [
      {
        title: 'GitHub Actions & CI/CD Workflows Quickstart',
        provider: 'GitHub Skills',
        format: 'Hands-On Lab',
        duration: '2 hrs',
        url: 'https://skills.github.com/',
      },
      {
        title: 'CI/CD Pipeline Fundamentals',
        provider: 'GitLab Learn',
        format: 'Interactive Course',
        duration: '2.5 hrs',
        url: 'https://docs.gitlab.com/ee/ci/',
      },
    ],
  },
  {
    keywords: ['python', 'fastapi', 'pytorch', 'ocr', 'computer vision', 'time-series', 'mlops', 'machine learning', 'data'],
    resources: [
      {
        title: 'Scientific Computing & Machine Learning with Python',
        provider: 'freeCodeCamp',
        format: 'Free Certification',
        duration: '12 hrs',
        url: 'https://www.freecodecamp.org/learn/machine-learning-with-python/',
      },
      {
        title: 'Learn the Basics — PyTorch Official Tutorials',
        provider: 'PyTorch.org',
        format: 'Hands-On Lab',
        duration: '4 hrs',
        url: 'https://pytorch.org/tutorials/beginner/basics/intro.html',
      },
      {
        title: 'FastAPI Official User Guide & Async APIs',
        provider: 'FastAPI Docs',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://fastapi.tiangolo.com/tutorial/',
      },
    ],
  },
  {
    keywords: ['figma', 'design systems', 'prototyping', 'interaction design', 'usability testing', 'ui/ux'],
    resources: [
      {
        title: 'Figma Design Basics & Auto Layout Lessons',
        provider: 'Figma Learn',
        format: 'Interactive Course',
        duration: '3 hrs',
        url: 'https://help.figma.com/hc/en-us/categories/360002051613',
      },
      {
        title: 'Design Systems & Component Tokens Guide',
        provider: 'Figma Learn',
        format: 'Official Guide',
        duration: '2.5 hrs',
        url: 'https://www.figma.com/resource-library/design-systems/',
      },
      {
        title: 'Usability & User Research Methods',
        provider: 'Nielsen Norman Group (Free Articles)',
        format: 'Official Guide',
        duration: '2 hrs',
        url: 'https://www.nngroup.com/articles/usability-testing-101/',
      },
    ],
  },
  {
    keywords: ['product strategy', 'agile', 'scrum', 'jira', 'prd', 'user research'],
    resources: [
      {
        title: 'Atlassian Agile & Scrum Coach Playbook',
        provider: 'Atlassian Agile Coach',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://www.atlassian.com/agile',
      },
      {
        title: 'Jira Fundamentals & Sprint Planning',
        provider: 'Atlassian University (Free)',
        format: 'Interactive Course',
        duration: '2 hrs',
        url: 'https://university.atlassian.com/',
      },
    ],
  },
  {
    keywords: ['ifrs', 'accounting', 'tax', 'financial modeling', 'audit', 'treasury'],
    resources: [
      {
        title: 'IFRS Standards & Conceptual Framework Summaries',
        provider: 'IFRS Foundation',
        format: 'Official Guide',
        duration: '3 hrs',
        url: 'https://www.ifrs.org/issued-standards/list-of-standards/',
      },
      {
        title: 'Finance, Accounting & Valuation Foundations',
        provider: 'Khan Academy',
        format: 'Video Track',
        duration: '5 hrs',
        url: 'https://www.khanacademy.org/economics-finance-domain/core-finance',
      },
    ],
  },
  {
    keywords: ['b2b sales', 'hubspot', 'crm', 'pipeline', 'negotiation', 'product demos', 'acquisition'],
    resources: [
      {
        title: 'Inbound Sales & Pipeline Management Certification',
        provider: 'HubSpot Academy',
        format: 'Free Certification',
        duration: '3.5 hrs',
        url: 'https://academy.hubspot.com/courses/inbound-sales',
      },
      {
        title: 'HubSpot CRM Implementation & Reporting',
        provider: 'HubSpot Academy',
        format: 'Interactive Course',
        duration: '2 hrs',
        url: 'https://academy.hubspot.com/courses/hubspot-crm',
      },
    ],
  },
  {
    keywords: ['seo', 'google ads', 'google analytics', 'performance marketing', 'content strategy', 'conversion'],
    resources: [
      {
        title: 'Google Ads & Analytics 4 Certification Paths',
        provider: 'Google Skillshop',
        format: 'Free Certification',
        duration: '4 hrs',
        url: 'https://skillshop.withgoogle.com/',
      },
      {
        title: 'SEO & Content Marketing Fundamentals',
        provider: 'HubSpot Academy',
        format: 'Free Certification',
        duration: '4 hrs',
        url: 'https://academy.hubspot.com/courses/seo-training',
      },
    ],
  },
  {
    keywords: ['customer onboarding', 'zendesk', 'client retention', 'saas metrics', 'customer', 'technical support'],
    resources: [
      {
        title: 'Customer Success & Onboarding Fundamentals',
        provider: 'HubSpot Academy',
        format: 'Interactive Course',
        duration: '2.5 hrs',
        url: 'https://academy.hubspot.com/courses/customer-service',
      },
      {
        title: 'Zendesk Support Agent Foundations',
        provider: 'Zendesk Training (Free)',
        format: 'Interactive Course',
        duration: '2 hrs',
        url: 'https://training.zendesk.com/',
      },
    ],
  },
  {
    keywords: ['talent sourcing', 'applicant tracking', 'interviewing', 'employer branding', 'hr'],
    resources: [
      {
        title: 'Structured Interviewing & Bias Reduction Guide',
        provider: 'Google re:Work',
        format: 'Official Guide',
        duration: '1.5 hrs',
        url: 'https://rework.withgoogle.com/guides/hiring-use-structured-interviewing/',
      },
      {
        title: 'People Analytics & HR Metrics Basics',
        provider: 'Coursera (Free Audit)',
        format: 'Interactive Course',
        duration: '4 hrs',
        url: 'https://www.coursera.org/learn/wharton-people-analytics',
      },
    ],
  },
];

export function getFreeLearningResourcesForSkill(skill: string): FreeLearningResource[] {
  const lower = skill.trim().toLowerCase();
  const matched = FREE_LEARNING_CATALOG.find((entry) =>
    entry.keywords.some((kw) => lower === kw || lower.includes(kw) || kw.includes(lower))
  );

  if (matched) {
    return matched.resources.map((res, idx) => ({
      ...res,
      id: `${lower.replace(/[^a-z0-9]+/g, '-')}-${idx}`,
      cost: '100% Free',
    }));
  }

  const encoded = encodeURIComponent(skill.trim());
  return [
    {
      id: `${lower.replace(/[^a-z0-9]+/g, '-')}-fcc`,
      title: `${skill} Practical Tutorials & Guides`,
      provider: 'freeCodeCamp News',
      format: 'Official Guide',
      duration: '2–3 hrs',
      url: `https://www.freecodecamp.org/news/search/?query=${encoded}`,
      cost: '100% Free',
    },
    {
      id: `${lower.replace(/[^a-z0-9]+/g, '-')}-mslearn`,
      title: `${skill} Guided Learning Paths`,
      provider: 'Microsoft Learn',
      format: 'Interactive Course',
      duration: '2–4 hrs',
      url: `https://learn.microsoft.com/en-us/search/?terms=${encoded}`,
      cost: '100% Free',
    },
    {
      id: `${lower.replace(/[^a-z0-9]+/g, '-')}-coursera`,
      title: `${skill} Courses (Free Audit Track)`,
      provider: 'Coursera Audit',
      format: 'Video Track',
      duration: '4–6 hrs',
      url: `https://www.coursera.org/search?query=${encoded}`,
      cost: '100% Free',
    },
  ];
}

export function analyzeSavedJobsSkillGaps(
  profile: CandidateCompatibilityProfile,
  savedJobs: Job[]
): SavedJobsProfileAnalysis {
  const topThree = savedJobs.slice(0, 3);
  if (topThree.length === 0) {
    return {
      analyzedJobs: [],
      averageScore: 0,
      totalMissingSkills: 0,
      skillGaps: [],
      matchedSkillsAcrossTop3: [],
    };
  }

  const analyzedJobs: SavedJobGapComparison[] = topThree.map((job) => {
    const syntheticApp: CandidateApplication = {
      id: `saved-eval-${job.id}`,
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.company?.name,
      department: job.department,
      referenceCode: job.referenceCode,
      firstName: 'Candidate',
      lastName: 'Profile',
      email: '',
      phone: '',
      country: job.location.country,
      city: job.location.city,
      yearsOfExperience: 0,
      earliestStartDate: new Date().toISOString().slice(0, 10),
      resumeFileName: '',
      resumeFileSize: '',
      screeningAnswers: [],
      status: 'applied',
      submittedAt: new Date().toISOString(),
      recruiterNotes: [],
    };
    const compatibility = computeApplicationCompatibility(syntheticApp, job, profile);
    return { job, compatibility };
  });

  const gapMap = new Map<
    string,
    {
      skill: string;
      requiredByJobs: { id: string; title: string; companyName: string }[];
    }
  >();
  const matchedSet = new Map<string, string>();

  for (const { job, compatibility } of analyzedJobs) {
    for (const ms of compatibility.matchedSkills) {
      const key = ms.trim().toLowerCase();
      if (!matchedSet.has(key)) matchedSet.set(key, ms);
    }
    for (const missing of compatibility.missingSkills) {
      const key = missing.trim().toLowerCase();
      const existing = gapMap.get(key);
      const jobRef = {
        id: job.id,
        title: job.title,
        companyName: job.company?.name || 'MsmeBooks',
      };
      if (existing) {
        if (!existing.requiredByJobs.some((r) => r.id === job.id)) {
          existing.requiredByJobs.push(jobRef);
        }
      } else {
        gapMap.set(key, {
          skill: missing,
          requiredByJobs: [jobRef],
        });
      }
    }
  }

  const skillGaps: AggregatedSkillGap[] = Array.from(gapMap.values())
    .map((entry) => ({
      skill: entry.skill,
      requiredByJobs: entry.requiredByJobs,
      demandCount: entry.requiredByJobs.length,
      priority: (entry.requiredByJobs.length >= 2 ? 'High Impact' : 'Targeted') as 'High Impact' | 'Targeted',
      resources: getFreeLearningResourcesForSkill(entry.skill),
    }))
    .sort((a, b) => b.demandCount - a.demandCount || a.skill.localeCompare(b.skill));

  const averageScore = Math.round(
    analyzedJobs.reduce((sum, item) => sum + item.compatibility.overallScore, 0) / analyzedJobs.length
  );

  return {
    analyzedJobs,
    averageScore,
    totalMissingSkills: skillGaps.length,
    skillGaps,
    matchedSkillsAcrossTop3: Array.from(matchedSet.values()),
  };
}

import { CandidateApplication, Job } from '../types/career';
import { CandidateWorkExperience } from '../types/auth';

export interface CandidateCompatibilityProfile {
  skills: string[];
  experienceLevel?: string;
  targetRole?: string;
  bio?: string;
  workHistory?: CandidateWorkExperience[];
  yearsOfExperience?: number;
}

export type CompatibilityTier = 'strong' | 'good' | 'partial' | 'gap';

export interface CompatibilityResult {
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  tier: CompatibilityTier;
  tierLabel: 'Strong Fit' | 'Good Fit' | 'Partial Fit' | 'Stretch Role';
  matchedSkills: string[];
  missingSkills: string[];
  totalJobSkills: number;
  candidateYears: number;
  requiredYears: number;
  requiredExperienceLabel: string;
  experienceStatusLabel: string;
  matchedQualifications: string[];
  roleAligned: boolean;
}

const SKILL_ALIASES: Record<string, string> = {
  ts: 'typescript',
  typescript: 'typescript',
  js: 'javascript',
  javascript: 'javascript',
  reactjs: 'react',
  'react.js': 'react',
  react: 'react',
  nodejs: 'node.js',
  'node.js': 'node.js',
  node: 'node.js',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  psql: 'postgresql',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  'tailwind css': 'tailwind css',
  rest: 'rest api',
  'rest api': 'rest api',
  'restful api': 'rest api',
  'restful apis': 'rest api',
  ml: 'machine learning',
  'machine learning': 'machine learning',
  ai: 'artificial intelligence',
  'artificial intelligence': 'artificial intelligence',
  k8s: 'kubernetes',
  kubernetes: 'kubernetes',
  'ci/cd': 'ci/cd',
  cicd: 'ci/cd',
  'ui/ux': 'ui/ux',
  ux: 'ui/ux',
  ui: 'ui/ux',
  'product design': 'ui/ux',
  py: 'python',
  python: 'python',
  golang: 'go',
  go: 'go',
};

const STOP_WORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'from',
  'into',
  'that',
  'this',
  'your',
  'will',
  'have',
  'years',
  'year',
  'experience',
  'production',
  'building',
  'strong',
  'excellent',
  'demonstrated',
  'ability',
  'working',
  'across',
  'using',
  'knowledge',
  'understanding',
  'senior',
  'junior',
  'mid',
  'level',
  'lead',
  'developer',
  'engineer',
  'specialist',
  'manager',
]);

function normalizeSkillToken(skill: string): string {
  const cleaned = skill.trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] || cleaned;
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export function estimateCandidateYears(profile: CandidateCompatibilityProfile, app?: CandidateApplication): number {
  let maxYears = 0;

  if (typeof profile.yearsOfExperience === 'number' && !Number.isNaN(profile.yearsOfExperience)) {
    maxYears = Math.max(maxYears, profile.yearsOfExperience);
  }

  const levelText = (profile.experienceLevel || '').toLowerCase();
  const levelDigits = levelText.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/);
  if (levelDigits?.[1]) {
    maxYears = Math.max(maxYears, parseInt(levelDigits[1], 10));
  } else if (levelText.includes('executive') || levelText.includes('principal') || levelText.includes('director')) {
    maxYears = Math.max(maxYears, 9);
  } else if (levelText.includes('lead') || levelText.includes('staff') || levelText.includes('manager')) {
    maxYears = Math.max(maxYears, 7);
  } else if (levelText.includes('senior')) {
    maxYears = Math.max(maxYears, 6);
  } else if (levelText.includes('mid')) {
    maxYears = Math.max(maxYears, 3);
  } else if (levelText.includes('junior')) {
    maxYears = Math.max(maxYears, 1.5);
  } else if (levelText.includes('entry') || levelText.includes('intern') || levelText.includes('graduate')) {
    maxYears = Math.max(maxYears, 0.5);
  }

  if (Array.isArray(profile.workHistory) && profile.workHistory.length > 0) {
    const currentYear = new Date().getFullYear();
    let minStart = Infinity;
    let maxEnd = 0;

    for (const item of profile.workHistory) {
      const period = (item.period || '').trim();
      const years = period.match(/\b(19\d{2}|20\d{2})\b/g);
      if (years && years.length > 0) {
        const start = parseInt(years[0], 10);
        const end = /present|current|now/i.test(period)
          ? currentYear
          : years.length > 1
            ? parseInt(years[years.length - 1], 10)
            : start + 1;
        if (start <= currentYear) {
          minStart = Math.min(minStart, start);
          maxEnd = Math.max(maxEnd, Math.min(end, currentYear));
        }
      }
    }

    if (minStart !== Infinity && maxEnd >= minStart) {
      maxYears = Math.max(maxYears, Math.max(1, maxEnd - minStart));
    } else if (maxYears === 0) {
      maxYears = profile.workHistory.length * 2;
    }
  }

  if (maxYears === 0 && app && typeof app.yearsOfExperience === 'number') {
    maxYears = app.yearsOfExperience;
  }

  return Math.round(maxYears * 10) / 10;
}

function resolveRequiredYearsFromJob(job?: Job, appTitle?: string): { years: number; label: string } {
  if (job) {
    for (const qual of job.requiredQualifications || []) {
      const match = qual.match(/(\d+)\+?\s*(?:years?|yrs?)/i);
      if (match?.[1]) {
        const parsed = parseInt(match[1], 10);
        return {
          years: parsed,
          label: `${job.experienceLevel} (${parsed}+ yrs)`,
        };
      }
    }

    switch (job.experienceLevel) {
      case 'Internship':
        return { years: 0, label: 'Internship (0 yrs)' };
      case 'Entry Level':
        return { years: 0, label: 'Entry Level (0–1 yr)' };
      case 'Junior':
        return { years: 1, label: 'Junior (1+ yr)' };
      case 'Mid-Level':
        return { years: 3, label: 'Mid-Level (3+ yrs)' };
      case 'Senior':
        return { years: 5, label: 'Senior (5+ yrs)' };
      case 'Lead/Manager':
        return { years: 7, label: 'Lead/Manager (7+ yrs)' };
      case 'Executive':
        return { years: 10, label: 'Executive (10+ yrs)' };
    }
  }

  const title = (appTitle || '').toLowerCase();
  if (title.includes('principal') || title.includes('staff') || title.includes('lead') || title.includes('head')) {
    return { years: 7, label: 'Lead (7+ yrs)' };
  }
  if (title.includes('senior') || title.includes('sr.')) {
    return { years: 5, label: 'Senior (5+ yrs)' };
  }
  if (title.includes('graduate') || title.includes('intern') || title.includes('trainee')) {
    return { years: 0, label: 'Entry / Graduate (0 yrs)' };
  }
  return { years: 3, label: 'Mid-Level (3+ yrs)' };
}

export function findJobForApplication(app: CandidateApplication, jobs: Job[]): Job | undefined {
  if (!jobs || jobs.length === 0) return undefined;
  const byId = jobs.find((j) => j.id === app.jobId);
  if (byId) return byId;

  const targetTitle = (app.jobTitle || '').trim().toLowerCase();
  const byExactTitle = jobs.find((j) => j.title.trim().toLowerCase() === targetTitle);
  if (byExactTitle) return byExactTitle;

  return jobs.find((j) => {
    const jt = j.title.trim().toLowerCase();
    return jt.includes(targetTitle) || targetTitle.includes(jt);
  });
}

export function computeApplicationCompatibility(
  app: CandidateApplication,
  job: Job | undefined,
  profile: CandidateCompatibilityProfile
): CompatibilityResult {
  const rawProfileSkills =
    profile.skills && profile.skills.length > 0
      ? profile.skills
      : app.skills || [];

  const normalizedProfileSkills = new Set(rawProfileSkills.map(normalizeSkillToken).filter(Boolean));
  const profileNarrativeCorpus = [
    profile.targetRole || '',
    profile.bio || '',
    ...(profile.workHistory || []).flatMap((w) => [w.title, w.company, w.highlights]),
    app.currentJobTitle || '',
    app.extractedSummary || '',
  ]
    .join(' ')
    .toLowerCase();

  // Derive target job skills (fallback to department-appropriate skills if job wasn't found)
  const targetSkills =
    job && job.skills && job.skills.length > 0
      ? job.skills
      : app.skills && app.skills.length > 0
        ? app.skills
        : ['Communication', 'Problem Solving'];

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const jobSkill of targetSkills) {
    const normJobSkill = normalizeSkillToken(jobSkill);
    const hasExactOrAlias = normalizedProfileSkills.has(normJobSkill);
    const hasPartialSkill = Array.from(normalizedProfileSkills).some(
      (ps) =>
        ps === normJobSkill ||
        (ps.length >= 3 && normJobSkill.includes(ps)) ||
        (normJobSkill.length >= 3 && ps.includes(normJobSkill))
    );
    const mentionedInExperience =
      normJobSkill.length >= 2 && profileNarrativeCorpus.includes(normJobSkill);

    if (hasExactOrAlias || hasPartialSkill || mentionedInExperience) {
      matchedSkills.push(jobSkill);
    } else {
      missingSkills.push(jobSkill);
    }
  }

  const totalJobSkills = targetSkills.length;
  const skillsScore =
    totalJobSkills > 0
      ? Math.round((matchedSkills.length / totalJobSkills) * 100)
      : 75;

  // Experience & role alignment evaluation
  const candidateYears = estimateCandidateYears(profile, app);
  const { years: requiredYears, label: requiredExperienceLabel } = resolveRequiredYearsFromJob(
    job,
    app.jobTitle
  );

  let baseExpScore = 100;
  let experienceStatusLabel = '';

  if (requiredYears === 0) {
    baseExpScore = 96;
    experienceStatusLabel =
      candidateYears > 0
        ? `Exceeds entry baseline (${candidateYears} yrs)`
        : 'Meets entry-level requirement';
  } else if (candidateYears >= requiredYears) {
    const bonus = Math.min(8, Math.round((candidateYears - requiredYears) * 2.5));
    baseExpScore = Math.min(100, 92 + bonus);
    experienceStatusLabel =
      candidateYears > requiredYears
        ? `Exceeds requirement (${candidateYears} yrs vs ${requiredYears}+ yrs)`
        : `Meets requirement (${candidateYears} yrs vs ${requiredYears}+ yrs)`;
  } else {
    const gap = Math.round((requiredYears - candidateYears) * 10) / 10;
    baseExpScore = Math.max(22, Math.round((candidateYears / requiredYears) * 86));
    experienceStatusLabel = `${gap} yr${gap === 1 ? '' : 's'} below target (${candidateYears} yrs vs ${requiredYears}+ yrs)`;
  }

  // Role & qualifications resonance check
  const jobTitleWords = new Set(tokenizeWords(job?.title || app.jobTitle || ''));
  const candidateRoleWords = new Set(
    tokenizeWords(
      [
        profile.targetRole || '',
        app.currentJobTitle || '',
        ...(profile.workHistory || []).map((w) => w.title),
      ].join(' ')
    )
  );

  let sharedRoleWords = 0;
  for (const w of jobTitleWords) {
    if (candidateRoleWords.has(w)) sharedRoleWords++;
  }
  const roleAligned =
    sharedRoleWords > 0 ||
    (job?.department &&
      profileNarrativeCorpus.includes(job.department.toLowerCase().split('&')[0].trim()));

  const matchedQualifications: string[] = [];
  const candidateTokens = new Set([
    ...Array.from(normalizedProfileSkills),
    ...tokenizeWords(profileNarrativeCorpus),
  ]);

  for (const qual of job?.requiredQualifications || []) {
    const qualWords = tokenizeWords(qual);
    const hits = qualWords.filter((w) => candidateTokens.has(w) || candidateTokens.has(normalizeSkillToken(w)));
    if (hits.length >= 2) {
      matchedQualifications.push(qual);
    }
  }

  const qualBonus = Math.min(6, matchedQualifications.length * 2) + (roleAligned ? 4 : -4);
  const experienceScore = Math.max(15, Math.min(100, baseExpScore + qualBonus));

  const rawOverall = Math.round(skillsScore * 0.62 + experienceScore * 0.38);
  const overallScore = Math.max(12, Math.min(100, rawOverall));

  let tier: CompatibilityTier = 'gap';
  let tierLabel: CompatibilityResult['tierLabel'] = 'Stretch Role';
  if (overallScore >= 80) {
    tier = 'strong';
    tierLabel = 'Strong Fit';
  } else if (overallScore >= 65) {
    tier = 'good';
    tierLabel = 'Good Fit';
  } else if (overallScore >= 45) {
    tier = 'partial';
    tierLabel = 'Partial Fit';
  }

  return {
    overallScore,
    skillsScore,
    experienceScore,
    tier,
    tierLabel,
    matchedSkills,
    missingSkills,
    totalJobSkills,
    candidateYears,
    requiredYears,
    requiredExperienceLabel,
    experienceStatusLabel,
    matchedQualifications: matchedQualifications.slice(0, 2),
    roleAligned: Boolean(roleAligned),
  };
}

import { CandidateEducation, CandidateWorkExperience, UserProfile } from '../types/auth';
import { Job, ParsedResumeData } from '../types/career';

export const BUILT_RESUME_STORAGE_KEY = 'msmebooks_built_resume';

export interface StoredFormattedAtsResume {
  header: {
    fullName: string;
    headline: string;
    contactLine: string;
    linksLine: string;
  };
  professionalSummary: string;
  coreCompetencies: string[];
  experience: Array<{
    title: string;
    company: string;
    location: string;
    period: string;
    bullets: string[];
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
    details?: string;
  }>;
  certifications: string[];
  atsScore: number;
  atsOptimizationNotes: string[];
  source?: string;
}

export interface StoredBuiltResume {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  targetRole: string;
  linkedinUrl: string;
  portfolioUrl: string;
  summary: string;
  skills: string[];
  certifications: string[];
  experiences: CandidateWorkExperience[];
  education: Array<CandidateEducation & { details?: string }>;
  formattedResume?: StoredFormattedAtsResume | null;
  atsScore?: number;
  isBuiltWithAi?: boolean;
  updatedAt: string;
}

interface BuiltResumeStorageEnvelope {
  byEmail?: Record<string, StoredBuiltResume>;
  latest?: StoredBuiltResume;
}

export function saveBuiltResume(payload: StoredBuiltResume): void {
  try {
    const raw = localStorage.getItem(BUILT_RESUME_STORAGE_KEY);
    let envelope: BuiltResumeStorageEnvelope = {};

    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && ('byEmail' in parsed || 'latest' in parsed)) {
        envelope = parsed as BuiltResumeStorageEnvelope;
      } else if (parsed && typeof parsed === 'object' && 'fullName' in parsed) {
        const legacy = parsed as StoredBuiltResume;
        const legacyEmail = legacy.email?.trim().toLowerCase();
        envelope = {
          latest: legacy,
          byEmail: legacyEmail ? { [legacyEmail]: legacy } : {},
        };
      }
    }

    const normalizedEmail = payload.email?.trim().toLowerCase();
    const nextByEmail = { ...(envelope.byEmail || {}) };
    if (normalizedEmail) {
      nextByEmail[normalizedEmail] = payload;
    }

    const nextEnvelope: BuiltResumeStorageEnvelope = {
      byEmail: nextByEmail,
      latest: payload,
    };

    localStorage.setItem(BUILT_RESUME_STORAGE_KEY, JSON.stringify(nextEnvelope));
    window.dispatchEvent(new Event('msmebooks_built_resume_updated'));
  } catch {
    // Ignore localStorage quota / privacy errors
  }
}

export function loadBuiltResume(preferredEmail?: string): StoredBuiltResume | null {
  try {
    const raw = localStorage.getItem(BUILT_RESUME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if ('byEmail' in parsed || 'latest' in parsed) {
      const envelope = parsed as BuiltResumeStorageEnvelope;
      const emailKey = preferredEmail?.trim().toLowerCase();
      if (emailKey && envelope.byEmail?.[emailKey]) {
        return envelope.byEmail[emailKey];
      }
      if (envelope.latest) {
        if (!emailKey || !envelope.latest.email || envelope.latest.email.trim().toLowerCase() === emailKey) {
          return envelope.latest;
        }
        // Still allow latest if user built a resume under a custom contact email in UserProfileModal
        return envelope.latest;
      }
      return null;
    }

    if ('fullName' in parsed) {
      return parsed as StoredBuiltResume;
    }

    return null;
  } catch {
    return null;
  }
}

export function estimateYearsOfExperience(
  experiences: Array<{ period?: string }> | undefined,
  experienceLevel?: string
): number {
  const currentYear = new Date().getFullYear();

  if (experiences && experiences.length > 0) {
    let minStartYear = currentYear;
    let maxEndYear = 0;
    let foundAnyYear = false;

    for (const exp of experiences) {
      const period = exp.period || '';
      const years = period.match(/\b(19\d{2}|20\d{2})\b/g)?.map(Number) || [];
      const hasPresent = /present|current|now|date/i.test(period);

      if (years.length > 0) {
        foundAnyYear = true;
        const start = Math.min(...years);
        const end = hasPresent ? currentYear : Math.max(...years);
        if (start < minStartYear) minStartYear = start;
        if (end > maxEndYear) maxEndYear = end;
      }
    }

    if (foundAnyYear && maxEndYear >= minStartYear) {
      return Math.max(1, Math.min(25, maxEndYear - minStartYear || 1));
    }

    return Math.max(1, Math.min(15, experiences.length * 2));
  }

  if (experienceLevel) {
    const lvl = experienceLevel.toLowerCase();
    if (lvl.includes('executive') || lvl.includes('vp') || lvl.includes('director')) return 10;
    if (lvl.includes('principal') || lvl.includes('staff') || lvl.includes('lead')) return 7;
    if (lvl.includes('senior')) return 5;
    if (lvl.includes('mid')) return 3;
    if (lvl.includes('junior') || lvl.includes('entry') || lvl.includes('intern')) return 1;
  }

  return 3;
}

export interface AutoFillResolution {
  parsedData: ParsedResumeData;
  fileName: string;
  fileSize: string;
  sourceLabel: string;
  atsScore?: number;
}

export function buildParsedResumeFromBuiltOrProfile({
  builtResume,
  user,
  job,
}: {
  builtResume: StoredBuiltResume | null;
  user: UserProfile | null;
  job: Job;
}): AutoFillResolution | null {
  const candidateProfile = user?.roleData.role === 'candidate' ? user.roleData.data : null;

  const hasBuiltContent = Boolean(
    builtResume &&
      (builtResume.formattedResume ||
        builtResume.experiences.length > 0 ||
        builtResume.skills.length > 0 ||
        builtResume.summary.trim().length > 0 ||
        builtResume.fullName.trim().length > 0)
  );

  const hasProfileContent = Boolean(
    user &&
      candidateProfile &&
      (candidateProfile.workHistory?.length ||
        candidateProfile.education?.length ||
        candidateProfile.skills?.length ||
        candidateProfile.resumeFileName ||
        candidateProfile.bio?.trim() ||
        candidateProfile.targetRole?.trim())
  );

  if (!hasBuiltContent && !hasProfileContent) {
    return null;
  }

  const rawFullName = (
    builtResume?.formattedResume?.header.fullName ||
    builtResume?.fullName ||
    user?.fullName ||
    ''
  ).trim();

  const nameParts = rawFullName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  const email = (builtResume?.email || user?.email || '').trim();
  const phone = (builtResume?.phone || user?.phone || '').trim();
  const city = (builtResume?.city || user?.city || '').trim();
  const country = (builtResume?.country || user?.country || 'Nigeria').trim();
  const linkedinUrl = (builtResume?.linkedinUrl || candidateProfile?.linkedinUrl || '').trim();
  const portfolioUrl = (builtResume?.portfolioUrl || candidateProfile?.portfolioUrl || '').trim();

  const experiences =
    builtResume?.formattedResume?.experience?.length
      ? builtResume.formattedResume.experience
      : builtResume?.experiences?.length
      ? builtResume.experiences
      : candidateProfile?.workHistory || [];

  const latestExperience = experiences[0];
  const currentJobTitle = (
    latestExperience?.title
      ? latestExperience.company
        ? `${latestExperience.title} at ${latestExperience.company}`
        : latestExperience.title
      : builtResume?.formattedResume?.header.headline ||
        builtResume?.targetRole ||
        candidateProfile?.targetRole ||
        ''
  ).trim();

  const yearsOfExperience = estimateYearsOfExperience(
    experiences,
    candidateProfile?.experienceLevel
  );

  const skills = Array.from(
    new Set(
      (builtResume?.formattedResume?.coreCompetencies?.length
        ? builtResume.formattedResume.coreCompetencies
        : builtResume?.skills?.length
        ? builtResume.skills
        : candidateProfile?.skills || []
      )
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  const jobSkills = job.skills || [];
  const matchedSkills = jobSkills.filter((js) =>
    skills.some(
      (cs) =>
        cs.toLowerCase() === js.toLowerCase() ||
        cs.toLowerCase().includes(js.toLowerCase()) ||
        js.toLowerCase().includes(cs.toLowerCase())
    )
  );
  const missingSkills = jobSkills.filter(
    (js) => !matchedSkills.some((ms) => ms.toLowerCase() === js.toLowerCase())
  );

  const matchScore =
    jobSkills.length > 0
      ? Math.max(55, Math.min(99, Math.round((matchedSkills.length / jobSkills.length) * 100)))
      : builtResume?.formattedResume?.atsScore || builtResume?.atsScore || 85;

  const summaryText = (
    builtResume?.formattedResume?.professionalSummary ||
    builtResume?.summary ||
    candidateProfile?.bio ||
    (currentJobTitle
      ? `Results-oriented ${currentJobTitle} with ${yearsOfExperience}+ years of experience delivering high-impact outcomes across ${skills.slice(0, 4).join(', ') || job.department}.`
      : '')
  ).trim();

  const topHighlight =
    builtResume?.formattedResume?.experience?.[0]?.bullets?.[0] ||
    builtResume?.experiences?.[0]?.highlights?.split(/\n|;/)[0]?.trim() ||
    candidateProfile?.workHistory?.[0]?.highlights?.split(/\n|;/)[0]?.trim() ||
    '';

  const fintechExcitement = `With my background as ${
    currentJobTitle || candidateProfile?.targetRole || 'a specialist in this domain'
  } and core strengths in ${
    (matchedSkills.length > 0 ? matchedSkills : skills).slice(0, 3).join(', ') || job.department
  }, I am excited to help ${
    job.company?.name || 'MsmeBooks'
  } empower African MSMEs with reliable, scalable business technology.`;

  const distributedExperience = topHighlight
    ? `In my recent role (${currentJobTitle || 'recent experience'}), ${topHighlight.charAt(0).toLowerCase()}${topHighlight.slice(1)}`
    : `Bringing ${yearsOfExperience}+ years of hands-on experience delivering resilient workflows, clean architecture, and measurable business reliability.`;

  const safeFileBase = (rawFullName || 'Candidate').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const fileName =
    builtResume?.formattedResume || hasBuiltContent
      ? `${safeFileBase}_ATS_Built_Resume.pdf`
      : candidateProfile?.resumeFileName || `${safeFileBase}_Profile_Resume.pdf`;

  const fileSize = builtResume?.formattedResume
    ? `ATS ${builtResume.formattedResume.atsScore}% · Built in Profile`
    : hasBuiltContent
    ? 'Resume Builder · Ready'
    : 'Saved Profile CV';

  const sourceLabel = builtResume?.formattedResume
    ? 'AI-Built ATS Resume'
    : hasBuiltContent
    ? 'Saved Resume Builder Draft'
    : 'Saved Candidate Profile';

  return {
    parsedData: {
      firstName,
      lastName,
      email,
      phone,
      country,
      city,
      yearsOfExperience,
      currentJobTitle,
      linkedinUrl,
      portfolioUrl,
      skills,
      matchedSkills,
      missingSkills,
      matchScore,
      summary: summaryText,
      screeningAnswers: {
        fintechExcitement,
        distributedExperience,
      },
    },
    fileName,
    fileSize,
    sourceLabel,
    atsScore: builtResume?.formattedResume?.atsScore || builtResume?.atsScore,
  };
}

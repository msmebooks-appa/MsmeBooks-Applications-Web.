import { UserProfile } from '../types/auth';
import { ParsedResumeData } from '../types/career';
import { loadBuiltResume } from './builtResumeStorage';

export interface HighlightedAccomplishment {
  id: string;
  accomplishment: string;
  sourceRole: string;
  impactCategory: string;
  justification: string;
  weight: 'High Impact' | 'Core Proof' | 'Supporting';
  hasQuantifiedMetric: boolean;
}

export interface LeverageDimension {
  key: 'impact' | 'scarcity' | 'seniority' | 'askSpread';
  label: string;
  score: number;
  note: string;
}

export interface ResumeExperienceEntry {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

export interface ResumeLeverageSnapshot {
  sourceLabel: string;
  hasResumeData: boolean;
  fullName: string;
  currentTitle: string;
  yearsOfExperience: number;
  skills: string[];
  certifications: string[];
  summary: string;
  experiences: ResumeExperienceEntry[];
  leverageScore: number;
  leverageTier: string;
  leverageSummary: string;
  dimensions: LeverageDimension[];
  highlightedAccomplishments: HighlightedAccomplishment[];
}

interface CandidateStatement {
  text: string;
  sourceRole: string;
}

const IMPACT_VERBS = [
  'architected',
  'built',
  'scaled',
  'reduced',
  'increased',
  'led',
  'launched',
  'delivered',
  'optimized',
  'engineered',
  'spearheaded',
  'designed',
  'automated',
  'mentored',
  'drove',
  'migrated',
  'implemented',
  'established',
  'owned',
  'shipped',
];

function splitIntoStatements(raw: string): string[] {
  return raw
    .split(/\n+|•|;|\.(?=\s+[A-Z0-9])/)
    .map((line) => line.replace(/^[\s\-*•\d.)]+/, '').trim())
    .filter((line) => line.length >= 18);
}

function classifyImpact(text: string): { category: string; hasMetric: boolean; basePoints: number } {
  const lower = text.toLowerCase();
  const hasMetric =
    /\b\d+(\.\d+)?\s*(%|x|ms|s|k|m|b|\+|hrs?|hours?|days?|months?|years?|users?|merchants?|engineers?|countries|tps|rps)\b/i.test(
      text
    ) || /[\$€£₦]\s?\d+/.test(text);

  let category = 'Execution & Delivery';
  let bonus = 0;

  if (/(revenue|arr|gmv|transactions|conversion|growth|sales|merchant|customers|retention)/.test(lower)) {
    category = 'Revenue & Business Scale';
    bonus += 14;
  } else if (/(architect|latency|uptime|reliability|postgres|kafka|redis|microservices|cloud|security|zero.?downtime|idempotent)/.test(lower)) {
    category = 'Architecture & Reliability';
    bonus += 14;
  } else if (/(led|mentor|managed|squad|team|cross-functional|head of|director|stakeholder)/.test(lower)) {
    category = 'Leadership & Ownership';
    bonus += 12;
  } else if (/(cost|latency|mttr|automated|ci\/cd|optimized|efficiency|saved|faster)/.test(lower)) {
    category = 'Cost & Velocity';
    bonus += 11;
  }

  const verbHits = IMPACT_VERBS.filter((v) => lower.includes(v)).length;
  const basePoints = (hasMetric ? 28 : 10) + bonus + Math.min(18, verbHits * 6);
  return { category, hasMetric, basePoints };
}

export function buildResumeLeverageSnapshot(params: {
  user: UserProfile | null;
  roleTitle: string;
  seniority: string;
  currency: string;
  offeredSalary: number;
  targetSalary: number;
  leverageNotes: string;
  customResumeText?: string;
}): ResumeLeverageSnapshot {
  const {
    user,
    roleTitle,
    seniority,
    currency,
    offeredSalary,
    targetSalary,
    leverageNotes,
    customResumeText,
  } = params;

  const builtResume = loadBuiltResume(user?.email);
  const candidateData = user?.roleData.role === 'candidate' ? user.roleData.data : null;

  let parsedResume: ParsedResumeData | null = null;
  try {
    const rawParsed = localStorage.getItem('msmebooks_parsed_resume');
    if (rawParsed) parsedResume = JSON.parse(rawParsed) as ParsedResumeData;
  } catch {
    parsedResume = null;
  }

  const experiences: ResumeExperienceEntry[] = [];
  let sourceLabel = 'Negotiation Notes';

  if (builtResume?.formattedResume?.experience?.length) {
    sourceLabel = 'AI Resume Builder';
    for (const exp of builtResume.formattedResume.experience) {
      experiences.push({
        title: exp.title,
        company: exp.company,
        period: exp.period,
        bullets: Array.isArray(exp.bullets) ? exp.bullets.filter(Boolean) : [],
      });
    }
  } else if (builtResume?.experiences?.length) {
    sourceLabel = 'Saved Resume Draft';
    for (const exp of builtResume.experiences) {
      experiences.push({
        title: exp.title,
        company: exp.company,
        period: exp.period,
        bullets: splitIntoStatements(exp.highlights || ''),
      });
    }
  } else if (candidateData?.workHistory?.length) {
    sourceLabel = 'User Profile Work History';
    for (const exp of candidateData.workHistory) {
      experiences.push({
        title: exp.title,
        company: exp.company,
        period: exp.period,
        bullets: splitIntoStatements(exp.highlights || ''),
      });
    }
  }

  const skills = Array.from(
    new Set(
      [
        ...(builtResume?.formattedResume?.coreCompetencies || []),
        ...(builtResume?.skills || []),
        ...(candidateData?.skills || []),
        ...(parsedResume?.skills || []),
      ]
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  const certifications = Array.from(
    new Set((builtResume?.certifications || []).map((c) => c.trim()).filter(Boolean))
  );

  const summary = (
    builtResume?.formattedResume?.professionalSummary ||
    builtResume?.summary ||
    candidateData?.bio ||
    parsedResume?.summary ||
    ''
  ).trim();

  const currentTitle = (
    builtResume?.formattedResume?.header?.headline ||
    builtResume?.targetRole ||
    candidateData?.targetRole ||
    parsedResume?.currentJobTitle ||
    roleTitle
  ).trim();

  const yearsOfExperience =
    parsedResume?.yearsOfExperience ??
    (seniority.toLowerCase().includes('executive')
      ? 10
      : seniority.toLowerCase().includes('lead')
      ? 8
      : seniority.toLowerCase().includes('senior')
      ? 6
      : seniority.toLowerCase().includes('mid')
      ? 3
      : 1);

  const hasResumeData = Boolean(
    experiences.length > 0 ||
      skills.length > 0 ||
      summary.length > 0 ||
      (customResumeText && customResumeText.trim().length > 20)
  );

  if (customResumeText && customResumeText.trim().length > 20) {
    sourceLabel = experiences.length > 0 ? `${sourceLabel} + Pasted Resume` : 'Pasted Resume Highlights';
  } else if (!hasResumeData && parsedResume) {
    sourceLabel = 'Uploaded Resume';
  }

  // Collect candidate statements from all resume sources
  const rawStatements: CandidateStatement[] = [];

  if (customResumeText && customResumeText.trim().length > 15) {
    for (const line of splitIntoStatements(customResumeText)) {
      rawStatements.push({ text: line, sourceRole: 'Pasted Resume' });
    }
  }

  for (const exp of experiences) {
    const label = [exp.title, exp.company].filter(Boolean).join(' · ') || 'Work History';
    const fullLabel = exp.period ? `${label} (${exp.period})` : label;
    for (const bullet of exp.bullets) {
      rawStatements.push({ text: bullet, sourceRole: fullLabel });
    }
  }

  if (parsedResume?.screeningAnswers?.distributedExperience) {
    rawStatements.push({
      text: parsedResume.screeningAnswers.distributedExperience,
      sourceRole: parsedResume.currentJobTitle || 'Uploaded CV',
    });
  }
  if (parsedResume?.summary) {
    for (const line of splitIntoStatements(parsedResume.summary)) {
      rawStatements.push({ text: line, sourceRole: parsedResume.currentJobTitle || 'Uploaded CV Summary' });
    }
  }
  if (summary && rawStatements.length < 4) {
    for (const line of splitIntoStatements(summary)) {
      rawStatements.push({ text: line, sourceRole: currentTitle || 'Resume Summary' });
    }
  }
  if (leverageNotes.trim()) {
    for (const line of splitIntoStatements(leverageNotes)) {
      rawStatements.push({ text: line, sourceRole: 'Candidate Leverage Notes' });
    }
  }

  // Deduplicate and score statements against target role and target compensation
  const roleTokens = roleTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const seen = new Set<string>();
  const scored = rawStatements
    .filter((item) => {
      const normalized = item.text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (normalized.length < 18 || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .map((item, idx) => {
      const { category, hasMetric, basePoints } = classifyImpact(item.text);
      const lower = item.text.toLowerCase();
      const roleTokenMatches = roleTokens.filter((t) => lower.includes(t)).length;
      const skillMatches = skills.filter((s) => lower.includes(s.toLowerCase())).length;
      const totalRank = basePoints + roleTokenMatches * 8 + Math.min(12, skillMatches * 4);
      return {
        id: `acc-${idx}`,
        item,
        category,
        hasMetric,
        totalRank,
      };
    })
    .sort((a, b) => b.totalRank - a.totalRank);

  const topItems = scored.slice(0, 4);

  const safeOffered = Math.max(1, offeredSalary || 1);
  const safeTarget = Math.max(safeOffered, targetSalary || safeOffered);
  const askBumpPercent = Math.round(((safeTarget - safeOffered) / safeOffered) * 100);

  const highlightedAccomplishments: HighlightedAccomplishment[] = topItems.map((entry, idx) => {
    const weight: HighlightedAccomplishment['weight'] =
      idx === 0 || entry.hasMetric ? 'High Impact' : idx <= 2 ? 'Core Proof' : 'Supporting';

    let justification = '';
    if (entry.hasMetric) {
      justification = `Quantified proof in ${entry.category.toLowerCase()} directly supports moving compensation from ${currency} ${safeOffered.toLocaleString()} toward ${currency} ${safeTarget.toLocaleString()}/mo (+${askBumpPercent}%).`;
    } else if (entry.category === 'Leadership & Ownership') {
      justification = `Demonstrates multiplier scope expected at the ${seniority} band, lowering onboarding risk at your target ${currency} ${safeTarget.toLocaleString()}/mo range.`;
    } else {
      justification = `Establishes specialized domain readiness for ${roleTitle}, strengthening your anchor above the initial ${currency} ${safeOffered.toLocaleString()}/mo offer.`;
    }

    return {
      id: entry.id,
      accomplishment: entry.item.text,
      sourceRole: entry.item.sourceRole,
      impactCategory: entry.category,
      justification,
      weight,
      hasQuantifiedMetric: entry.hasMetric,
    };
  });

  // Compute 4 transparent leverage dimensions
  const metricCount = scored.filter((s) => s.hasMetric).length;
  const impactScore = Math.min(
    96,
    Math.max(
      38,
      44 + Math.min(3, metricCount) * 14 + Math.min(4, highlightedAccomplishments.length) * 3
    )
  );

  const roleOverlapCount = skills.filter(
    (sk) =>
      roleTitle.toLowerCase().includes(sk.toLowerCase()) ||
      leverageNotes.toLowerCase().includes(sk.toLowerCase()) ||
      ['typescript', 'node.js', 'postgresql', 'aws', 'kafka', 'system architecture', 'product strategy', 'fintech'].some(
        (k) => sk.toLowerCase().includes(k)
      )
  ).length;
  const scarcityScore = Math.min(
    95,
    Math.max(42, 48 + Math.min(5, skills.length) * 5 + Math.min(4, roleOverlapCount) * 5 + certifications.length * 4)
  );

  const seniorityBase = seniority.toLowerCase().includes('executive')
    ? 88
    : seniority.toLowerCase().includes('lead')
    ? 84
    : seniority.toLowerCase().includes('senior')
    ? 79
    : seniority.toLowerCase().includes('mid')
    ? 68
    : 56;
  const hasCompetingSignal = /(competing|other offer|multiple offers|final round)/i.test(
    `${leverageNotes} ${customResumeText || ''}`
  );
  const seniorityScore = Math.min(
    96,
    seniorityBase + (hasCompetingSignal ? 9 : 0) + (experiences.length >= 2 ? 4 : 0)
  );

  let askSpreadScore = 88;
  let askNote = `Target ask (+${askBumpPercent}%) sits squarely within standard counter-offer negotiation bands.`;
  if (askBumpPercent <= 0) {
    askSpreadScore = 72;
    askNote = 'Target matches initial offer; add 10–15% headroom or non-salary equity/review levers.';
  } else if (askBumpPercent <= 18) {
    askSpreadScore = 92;
    askNote = `+${askBumpPercent}% counter range is highly defensible with documented resume impact.`;
  } else if (askBumpPercent <= 30) {
    askSpreadScore = 78;
    askNote = `+${askBumpPercent}% ask requires pairing quantified ROI metrics with a staged review fallback.`;
  } else {
    askSpreadScore = 58;
    askNote = `+${askBumpPercent}% spread is aggressive; pair base request with sign-on bonus or 6-month milestone clause.`;
  }

  const leverageScore = Math.round(
    impactScore * 0.35 + scarcityScore * 0.25 + seniorityScore * 0.2 + askSpreadScore * 0.2
  );

  const leverageTier =
    leverageScore >= 82
      ? 'High Leverage'
      : leverageScore >= 68
      ? 'Strong Position'
      : leverageScore >= 54
      ? 'Balanced Case'
      : 'Needs More Proof';

  const leverageSummary =
    highlightedAccomplishments.length > 0
      ? `Your ${sourceLabel.toLowerCase()} surfaces ${highlightedAccomplishments.length} relevant proof points (${metricCount} quantified) supporting a +${Math.max(0, askBumpPercent)}% move toward ${currency} ${safeTarget.toLocaleString()}/mo.`
      : `Add specific resume metrics or connect your AI Resume Builder profile to boost quantified leverage toward ${currency} ${safeTarget.toLocaleString()}/mo.`;

  const dimensions: LeverageDimension[] = [
    {
      key: 'impact',
      label: 'Quantified Resume Impact',
      score: impactScore,
      note:
        metricCount > 0
          ? `${metricCount} metric-backed accomplishment${metricCount > 1 ? 's' : ''} detected in your resume.`
          : 'Add measurable figures (%, $, throughput, SLA) to strengthen proof.',
    },
    {
      key: 'scarcity',
      label: 'Role & Stack Scarcity',
      score: scarcityScore,
      note: `${skills.length || 0} documented competencies mapped to ${roleTitle}.`,
    },
    {
      key: 'seniority',
      label: 'Scope & Alternative Leverage',
      score: seniorityScore,
      note: hasCompetingSignal
        ? `${seniority} scope reinforced by competing opportunity signal.`
        : `${seniority} ownership profile across ${experiences.length || 1} documented role(s).`,
    },
    {
      key: 'askSpread',
      label: 'Target Range Defensibility',
      score: askSpreadScore,
      note: askNote,
    },
  ];

  return {
    sourceLabel,
    hasResumeData,
    fullName: builtResume?.fullName || user?.fullName || '',
    currentTitle,
    yearsOfExperience,
    skills,
    certifications,
    summary,
    experiences,
    leverageScore,
    leverageTier,
    leverageSummary,
    dimensions,
    highlightedAccomplishments,
  };
}

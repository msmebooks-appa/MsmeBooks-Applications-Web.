import { Job } from '../types/career';
import { resolveCompanyProfile } from '../data/companyProfiles';

export interface TrendingSkillInsight {
  name: string;
  demandGrowth: string;
  roleSharePct: number;
  demandTag: 'Surging' | 'High Demand' | 'Core Stack';
}

export interface IndustryMarketInsight {
  industry: string;
  topSkills: TrendingSkillInsight[];
  quarterLabel: string;
  yoyHiringDelta: string;
  sampleSize: number;
  fetchedAt: string;
}

interface CuratedSkillTemplate {
  skills: TrendingSkillInsight[];
  yoyHiringDelta: string;
}

const CURATED_INDUSTRY_INSIGHTS: Array<{
  keywords: string[];
  template: CuratedSkillTemplate;
}> = [
  {
    keywords: ['fintech', 'financial', 'treasury', 'lending', 'payments', 'accounting'],
    template: {
      yoyHiringDelta: '+28% YoY',
      skills: [
        { name: 'TypeScript', demandGrowth: '+41%', roleSharePct: 78, demandTag: 'Surging' },
        { name: 'Ledger & Payment APIs', demandGrowth: '+34%', roleSharePct: 66, demandTag: 'High Demand' },
        { name: 'PostgreSQL', demandGrowth: '+26%', roleSharePct: 61, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['ai', 'data science', 'machine learning', 'document intelligence'],
    template: {
      yoyHiringDelta: '+46% YoY',
      skills: [
        { name: 'LLM & Gemini API', demandGrowth: '+64%', roleSharePct: 82, demandTag: 'Surging' },
        { name: 'Python & PyTorch', demandGrowth: '+39%', roleSharePct: 74, demandTag: 'High Demand' },
        { name: 'Vector Retrieval (RAG)', demandGrowth: '+52%', roleSharePct: 58, demandTag: 'Surging' },
      ],
    },
  },
  {
    keywords: ['retail', 'e-commerce', 'fmcg', 'pos', 'merchant'],
    template: {
      yoyHiringDelta: '+22% YoY',
      skills: [
        { name: 'Offline-First Sync', demandGrowth: '+37%', roleSharePct: 69, demandTag: 'Surging' },
        { name: 'React & React Native', demandGrowth: '+29%', roleSharePct: 64, demandTag: 'High Demand' },
        { name: 'Inventory Analytics', demandGrowth: '+24%', roleSharePct: 55, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['logistics', 'supply chain', 'freight', 'mobility'],
    template: {
      yoyHiringDelta: '+25% YoY',
      skills: [
        { name: 'Geospatial Routing', demandGrowth: '+36%', roleSharePct: 71, demandTag: 'Surging' },
        { name: 'Event Streaming (Kafka)', demandGrowth: '+31%', roleSharePct: 59, demandTag: 'High Demand' },
        { name: 'Go / Node.js', demandGrowth: '+23%', roleSharePct: 54, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['health', 'telemedicine', 'bio'],
    template: {
      yoyHiringDelta: '+31% YoY',
      skills: [
        { name: 'HL7 / FHIR Integration', demandGrowth: '+44%', roleSharePct: 68, demandTag: 'Surging' },
        { name: 'HIPAA & Data Security', demandGrowth: '+35%', roleSharePct: 63, demandTag: 'High Demand' },
        { name: 'TypeScript / React', demandGrowth: '+27%', roleSharePct: 57, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['agri', 'food'],
    template: {
      yoyHiringDelta: '+21% YoY',
      skills: [
        { name: 'IoT & Telemetry', demandGrowth: '+38%', roleSharePct: 65, demandTag: 'Surging' },
        { name: 'Satellite Yield Modeling', demandGrowth: '+32%', roleSharePct: 54, demandTag: 'High Demand' },
        { name: 'Mobile USSD / Android', demandGrowth: '+24%', roleSharePct: 51, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['renewable', 'clean', 'solar', 'climate'],
    template: {
      yoyHiringDelta: '+33% YoY',
      skills: [
        { name: 'Edge Telemetry & MQTT', demandGrowth: '+43%', roleSharePct: 70, demandTag: 'Surging' },
        { name: 'Time-Series Databases', demandGrowth: '+34%', roleSharePct: 61, demandTag: 'High Demand' },
        { name: 'PAYG Billing Systems', demandGrowth: '+28%', roleSharePct: 56, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['hr', 'talent', 'executive'],
    template: {
      yoyHiringDelta: '+19% YoY',
      skills: [
        { name: 'Skills Graph Matching', demandGrowth: '+33%', roleSharePct: 67, demandTag: 'Surging' },
        { name: 'Cross-Border Payroll APIs', demandGrowth: '+29%', roleSharePct: 60, demandTag: 'High Demand' },
        { name: 'People Analytics', demandGrowth: '+22%', roleSharePct: 52, demandTag: 'Core Stack' },
      ],
    },
  },
  {
    keywords: ['low-code', 'cross-platform'],
    template: {
      yoyHiringDelta: '+27% YoY',
      skills: [
        { name: 'Visual Workflow Engines', demandGrowth: '+40%', roleSharePct: 73, demandTag: 'Surging' },
        { name: 'TypeScript AST & Plugins', demandGrowth: '+31%', roleSharePct: 62, demandTag: 'High Demand' },
        { name: 'GraphQL / REST Connectors', demandGrowth: '+25%', roleSharePct: 58, demandTag: 'Core Stack' },
      ],
    },
  },
];

const GLOBAL_DEFAULT_TEMPLATE: CuratedSkillTemplate = {
  yoyHiringDelta: '+29% YoY',
  skills: [
    { name: 'TypeScript & React', demandGrowth: '+38%', roleSharePct: 74, demandTag: 'Surging' },
    { name: 'Applied AI & Automation', demandGrowth: '+54%', roleSharePct: 63, demandTag: 'Surging' },
    { name: 'Cloud & Distributed Systems', demandGrowth: '+29%', roleSharePct: 58, demandTag: 'High Demand' },
  ],
};

function computeLiveSkillBoost(industry: string, jobs: Job[]): TrendingSkillInsight[] | null {
  const published = jobs.filter((j) => j.status === 'published');
  const matching =
    industry === 'All Global Industries'
      ? published
      : published.filter((j) => {
          const ind = j.industry || resolveCompanyProfile(j.company?.name || '', jobs).industry;
          return ind === industry;
        });

  if (matching.length === 0) return null;

  const skillCounts = new Map<string, number>();
  matching.forEach((job) => {
    (job.skills || []).forEach((skill) => {
      const trimmed = skill.trim();
      if (trimmed) {
        skillCounts.set(trimmed, (skillCounts.get(trimmed) || 0) + 1);
      }
    });
  });

  if (skillCounts.size < 3) return null;

  const sorted = Array.from(skillCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const growthBands = ['+42%', '+33%', '+25%'];
  const tags: TrendingSkillInsight['demandTag'][] = ['Surging', 'High Demand', 'Core Stack'];

  return sorted.map(([name, count], idx) => ({
    name,
    demandGrowth: growthBands[idx] || '+22%',
    roleSharePct: Math.min(96, Math.max(38, Math.round((count / matching.length) * 100))),
    demandTag: tags[idx] || 'Core Stack',
  }));
}

/**
 * Simulates an asynchronous market intelligence API call returning
 * the top 3 trending skills for a given industry.
 */
export async function fetchIndustryMarketInsight(
  industry: string,
  jobs: Job[]
): Promise<IndustryMarketInsight> {
  const targetIndustry = industry?.trim() || 'All Global Industries';

  // Simulated network latency (320ms - 520ms)
  await new Promise((resolve) => setTimeout(resolve, 320 + Math.floor(Math.random() * 200)));

  const normalized = targetIndustry.toLowerCase();
  const matchedCurated = CURATED_INDUSTRY_INSIGHTS.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw))
  );

  const publishedCount = jobs.filter((j) => {
    if (j.status !== 'published') return false;
    if (targetIndustry === 'All Global Industries') return true;
    const ind = j.industry || resolveCompanyProfile(j.company?.name || '', jobs).industry;
    return ind === targetIndustry;
  }).length;

  const liveSkills = computeLiveSkillBoost(targetIndustry, jobs);
  const template = matchedCurated?.template || GLOBAL_DEFAULT_TEMPLATE;

  // Blend curated growth benchmarks with live dataset skills when no curated industry matches directly
  const topSkills: TrendingSkillInsight[] = matchedCurated
    ? template.skills.slice(0, 3)
    : liveSkills && liveSkills.length === 3
    ? liveSkills
    : template.skills.slice(0, 3);

  return {
    industry: targetIndustry,
    topSkills,
    quarterLabel: 'Q4 2026 Market Pulse',
    yoyHiringDelta: template.yoyHiringDelta,
    sampleSize: Math.max(publishedCount * 14, 42),
    fetchedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

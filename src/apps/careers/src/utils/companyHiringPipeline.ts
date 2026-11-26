import { PipelineStatus } from '../types/career';

export interface CompanyPipelineStage {
  id: string;
  label: string;
  shortDescription: string;
  typicalDuration: string;
  mappedStatuses: PipelineStatus[];
}

export interface CompanyHiringFlow {
  companyKey: string;
  companyDisplayName: string;
  flowLabel: string;
  stages: CompanyPipelineStage[];
}

export interface ResolvedPipelineProgress {
  companyDisplayName: string;
  flowLabel: string;
  stages: CompanyPipelineStage[];
  currentStageIndex: number;
  currentStage: CompanyPipelineStage;
  nextStage: CompanyPipelineStage | null;
  progressPercent: number;
  terminalOutcome: 'hired' | 'rejected' | 'withdrawn' | null;
}

const COMPANY_FLOWS: Record<string, CompanyPipelineStage[]> = {
  'msmebooks technologies': [
    {
      id: 'apply',
      label: 'Application Review',
      shortDescription: 'Talent team reviews your resume and skill match.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Recruiter Screen',
      shortDescription: '30-minute alignment call on role scope and expectations.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'Technical Assessment',
      shortDescription: 'Practical system architecture or domain case evaluation.',
      typicalDuration: '2–3 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Panel Interview',
      shortDescription: 'Deep-dive conversation with squad leads and peers.',
      typicalDuration: '45–60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer & Onboarding',
      shortDescription: 'Compensation alignment, contract, and start date.',
      typicalDuration: '2–4 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'msmebooks east africa hub': [
    {
      id: 'apply',
      label: 'Hub Review',
      shortDescription: 'East Africa recruiting team evaluates local market fit.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Culture & Role Screen',
      shortDescription: 'Introductory chat with Nairobi hub talent partner.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'Product Case Study',
      shortDescription: 'Hands-on merchant workflow or mobile commerce exercise.',
      typicalDuration: '2 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Nairobi Lead Loop',
      shortDescription: 'Cross-functional interview with East Africa leadership.',
      typicalDuration: '60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Final Offer',
      shortDescription: 'Offer package delivery and onboarding kickoff.',
      typicalDuration: '2–3 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'msmebooks ai labs': [
    {
      id: 'apply',
      label: 'Research Review',
      shortDescription: 'Applied AI leads inspect model portfolio and benchmarks.',
      typicalDuration: '2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'AI Engineering Screen',
      shortDescription: 'Technical chat covering ML fundamentals and deployment.',
      typicalDuration: '45 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'ML System Challenge',
      shortDescription: 'Inference latency, OCR/forecasting design evaluation.',
      typicalDuration: '3 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Research Committee',
      shortDescription: 'Final architecture loop with AI Labs researchers.',
      typicalDuration: '60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer Extended',
      shortDescription: 'Compensation, equity grant, and GPU cluster onboarding.',
      typicalDuration: '2–3 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'msmebooks pos hardware': [
    {
      id: 'apply',
      label: 'Application Intake',
      shortDescription: 'Hardware engineering squad reviews embedded/POS background.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Technical Screen',
      shortDescription: 'Initial discussion on Android POS & peripheral integrations.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'Diagnostics Lab',
      shortDescription: 'Practical troubleshooting & device communication exercise.',
      typicalDuration: '2 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Field Ops Interview',
      shortDescription: 'Interview with hardware reliability and deployment leads.',
      typicalDuration: '45 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer & Setup',
      shortDescription: 'Final terms and hardware lab equipment provisioning.',
      typicalDuration: '2 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'msmebooks graduate academy': [
    {
      id: 'apply',
      label: 'Cohort Application',
      shortDescription: 'Early-career talent team reviews academic & project history.',
      typicalDuration: '2–3 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Aptitude Screen',
      shortDescription: 'Structured problem-solving and foundational assessment.',
      typicalDuration: '45 min',
      mappedStatuses: ['screening', 'shortlisted', 'assessment'],
    },
    {
      id: 'interview',
      label: 'Mentor Group Loop',
      shortDescription: 'Collaborative case session with senior MsmeBooks mentors.',
      typicalDuration: '60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Academy Offer',
      shortDescription: 'Cohort acceptance and rotational squad placement.',
      typicalDuration: '2–4 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'paybridge financial systems': [
    {
      id: 'apply',
      label: 'CV & Compliance Check',
      shortDescription: 'Screening for treasury, fintech, and regulatory fit.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Talent Discovery',
      shortDescription: 'Alignment call on Pan-African payment infrastructure.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'Treasury & Risk Case',
      shortDescription: 'Scenario exercise on multi-currency settlement flows.',
      typicalDuration: '2 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Executive Panel',
      shortDescription: 'Final round with FinTech Ops and Risk Directors.',
      typicalDuration: '60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer & Vetting',
      shortDescription: 'Contract issuance and regulatory onboarding checks.',
      typicalDuration: '3–5 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'kopokopo merchant hub': [
    {
      id: 'apply',
      label: 'Profile Review',
      shortDescription: 'KopoKopo hiring team reviews merchant acquiring experience.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Hiring Lead Chat',
      shortDescription: 'Exploratory call covering SME growth & credit products.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted', 'assessment'],
    },
    {
      id: 'interview',
      label: 'Merchant Strategy Loop',
      shortDescription: 'Panel discussion with product and commercial leads.',
      typicalDuration: '50 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer Package',
      shortDescription: 'Formal offer review and team onboarding.',
      typicalDuration: '2 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'sabicommerce retail network': [
    {
      id: 'apply',
      label: 'Profile Screening',
      shortDescription: 'Talent team reviews B2B retail & distribution track record.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Commercial Discovery',
      shortDescription: 'Initial screen on FMCG growth and merchant operations.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted', 'assessment'],
    },
    {
      id: 'interview',
      label: 'Leadership Interview',
      shortDescription: 'Final conversation with West Africa commercial leads.',
      typicalDuration: '45 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Offer & Onboarding',
      shortDescription: 'Final offer terms and regional onboarding schedule.',
      typicalDuration: '2–3 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'afrilogistics retail hub': [
    {
      id: 'apply',
      label: 'Intake Review',
      shortDescription: 'Operations hiring team evaluates supply-chain experience.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Ops & CX Screen',
      shortDescription: 'Screening call on SaaS onboarding and logistics KPIs.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted', 'assessment'],
    },
    {
      id: 'interview',
      label: 'Regional Director Loop',
      shortDescription: 'Stakeholder panel with Customer Success & Ops leads.',
      typicalDuration: '45 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Final Offer',
      shortDescription: 'Contract presentation and onboarding date confirmation.',
      typicalDuration: '2 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
  'apex tech talent africa': [
    {
      id: 'apply',
      label: 'Candidate Vetting',
      shortDescription: 'Apex recruiters review technical & leadership qualifications.',
      typicalDuration: '1–2 days',
      mappedStatuses: ['applied'],
    },
    {
      id: 'screen',
      label: 'Recruiter Discovery',
      shortDescription: 'Alignment conversation on target compensation and clients.',
      typicalDuration: '30 min',
      mappedStatuses: ['screening', 'shortlisted'],
    },
    {
      id: 'assessment',
      label: 'Technical Benchmark',
      shortDescription: 'Role-specific validation before client shortlist.',
      typicalDuration: '2 days',
      mappedStatuses: ['assessment'],
    },
    {
      id: 'interview',
      label: 'Partner Client Loop',
      shortDescription: 'Direct interview rounds with the hiring partner team.',
      typicalDuration: '60 min',
      mappedStatuses: ['interview'],
    },
    {
      id: 'offer',
      label: 'Placement Offer',
      shortDescription: 'Offer negotiation and placement finalization.',
      typicalDuration: '2–4 days',
      mappedStatuses: ['offer', 'hired'],
    },
  ],
};

const DEFAULT_COMPANY_FLOW: CompanyPipelineStage[] = [
  {
    id: 'apply',
    label: 'Application Review',
    shortDescription: 'Hiring team is reviewing your application materials.',
    typicalDuration: '1–3 days',
    mappedStatuses: ['applied'],
  },
  {
    id: 'screen',
    label: 'Recruiter Screen',
    shortDescription: 'Initial alignment call with the company talent partner.',
    typicalDuration: '30 min',
    mappedStatuses: ['screening', 'shortlisted'],
  },
  {
    id: 'assessment',
    label: 'Role Assessment',
    shortDescription: 'Practical skills or case study review with the team.',
    typicalDuration: '2–3 days',
    mappedStatuses: ['assessment'],
  },
  {
    id: 'interview',
    label: 'Final Interview',
    shortDescription: 'Panel conversation with hiring manager and peers.',
    typicalDuration: '45–60 min',
    mappedStatuses: ['interview'],
  },
  {
    id: 'offer',
    label: 'Offer Stage',
    shortDescription: 'Final decision, compensation offer, and onboarding.',
    typicalDuration: '2–4 days',
    mappedStatuses: ['offer', 'hired'],
  },
];

export function resolveCompanyHiringFlow(companyName?: string): CompanyHiringFlow {
  const displayName = (companyName || 'MsmeBooks Technologies').trim();
  const normalized = displayName.toLowerCase();

  // Exact match first, then substring match against known company flows
  const exact = COMPANY_FLOWS[normalized];
  if (exact) {
    return {
      companyKey: normalized,
      companyDisplayName: displayName,
      flowLabel: `${displayName} Hiring Flow`,
      stages: exact,
    };
  }

  const partialKey = Object.keys(COMPANY_FLOWS).find(
    (key) => normalized.includes(key) || key.includes(normalized)
  );
  if (partialKey) {
    return {
      companyKey: partialKey,
      companyDisplayName: displayName,
      flowLabel: `${displayName} Hiring Flow`,
      stages: COMPANY_FLOWS[partialKey],
    };
  }

  return {
    companyKey: normalized,
    companyDisplayName: displayName,
    flowLabel: `${displayName} Hiring Flow`,
    stages: DEFAULT_COMPANY_FLOW,
  };
}

export function resolveApplicationPipelineProgress(
  companyName: string | undefined,
  status: PipelineStatus
): ResolvedPipelineProgress {
  const flow = resolveCompanyHiringFlow(companyName);
  const { stages } = flow;

  const terminalOutcome: 'hired' | 'rejected' | 'withdrawn' | null =
    status === 'hired'
      ? 'hired'
      : status === 'rejected'
        ? 'rejected'
        : status === 'withdrawn'
          ? 'withdrawn'
          : null;

  let stageIndex = stages.findIndex((s) => s.mappedStatuses.includes(status));

  if (stageIndex === -1) {
    if (terminalOutcome === 'hired') {
      stageIndex = stages.length - 1;
    } else if (terminalOutcome === 'rejected' || terminalOutcome === 'withdrawn') {
      stageIndex = Math.min(1, stages.length - 1);
    } else {
      stageIndex = 0;
    }
  }

  const currentStage = stages[stageIndex];
  const nextStage =
    terminalOutcome || stageIndex >= stages.length - 1 ? null : stages[stageIndex + 1];

  const progressPercent =
    terminalOutcome === 'hired'
      ? 100
      : Math.round(((stageIndex + 1) / stages.length) * 100);

  return {
    companyDisplayName: flow.companyDisplayName,
    flowLabel: flow.flowLabel,
    stages,
    currentStageIndex: stageIndex,
    currentStage,
    nextStage,
    progressPercent,
    terminalOutcome,
  };
}

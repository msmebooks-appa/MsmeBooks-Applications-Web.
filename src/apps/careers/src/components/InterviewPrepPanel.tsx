import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  Layers,
  MessageSquare,
  Lightbulb,
  ChevronRight,
  Loader2,
} from 'lucide-react';

export interface BehavioralQuestionItem {
  id: string;
  competency: string;
  question: string;
  whatRecruitersLookFor: string;
  starHints: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
}

export interface JobCategoryQuestionBank {
  id: string;
  label: string;
  summary: string;
  questions: BehavioralQuestionItem[];
}

export interface StarDraft {
  situation: string;
  task: string;
  action: string;
  result: string;
  updatedAt?: string;
}

const STORAGE_KEY = 'msmebooks_interview_prep_drafts_v1';

export const INTERVIEW_CATEGORY_BANK: JobCategoryQuestionBank[] = [
  {
    id: 'software-engineering',
    label: 'Software Engineering',
    summary: 'System ownership, production incident response, code quality trade-offs, and cross-team collaboration.',
    questions: [
      {
        id: 'se-1',
        competency: 'Incident Ownership',
        question: 'Tell me about a critical production bug or outage you helped resolve under pressure. How did you triage and prevent recurrence?',
        whatRecruitersLookFor: 'Calm structured debugging, transparent stakeholder communication, root-cause analysis, and systemic follow-up fixes.',
        starHints: {
          situation: 'e.g., Payment webhook latency spiked 4x during peak checkout traffic on a Friday afternoon...',
          task: 'e.g., As on-call backend engineer, I needed to restore SLA (<300ms) and protect in-flight transactions...',
          action: 'e.g., Isolated a locking query via APM traces, deployed a read-replica hotfix, and posted 15-min updates...',
          result: 'e.g., Restored uptime in 28 minutes with zero lost payments and added automated load alerts cutting MTTR by 45%...',
        },
      },
      {
        id: 'se-2',
        competency: 'Technical Trade-offs',
        question: 'Describe a time you had to ship a feature quickly while managing technical debt. How did you decide what compromises were acceptable?',
        whatRecruitersLookFor: 'Pragmatic judgment, clear articulation of short- vs long-term risks, and documented cleanup plans.',
        starHints: {
          situation: 'e.g., Launching an enterprise billing export 10 days before a key customer renewal...',
          task: 'e.g., Deliver reliable CSV/PDF reporting without destabilizing the core ledger service...',
          action: 'e.g., Built an isolated worker queue first, deferred custom theming, and filed scoped refactor tickets...',
          result: 'e.g., Hit the renewal deadline, onboarded 12 accounts, and retired the temporary adapter two sprints later...',
        },
      },
      {
        id: 'se-3',
        competency: 'Constructive Disagreement',
        question: 'Share an example where you strongly disagreed with an architectural or product decision made by a peer or manager. How did you handle it?',
        whatRecruitersLookFor: 'Data-driven persuasion, active listening, psychological safety, and commitment once decided.',
        starHints: {
          situation: 'e.g., Team proposed migrating to a multi-region active-active database mid-quarter...',
          task: 'e.g., Evaluate operational complexity against our actual 99.9% regional latency target...',
          action: 'e.g., Wrote a 2-page RFC benchmarking cost, failure modes, and a phased read-replica alternative...',
          result: 'e.g., Team adopted the phased approach, saving ~4 weeks of sprint capacity and 35% infra spend...',
        },
      },
      {
        id: 'se-4',
        competency: 'Mentorship & Scale',
        question: 'Tell me about a time you raised the engineering bar for your team—through code reviews, tooling, documentation, or mentoring.',
        whatRecruitersLookFor: 'Multiplier mindset, empathy in feedback, and measurable team velocity or quality improvements.',
        starHints: {
          situation: 'e.g., Onboarding three junior frontend hires while flaky integration tests slowed CI merges...',
          task: 'e.g., Reduce PR turnaround time and make codebase conventions easy to follow...',
          action: 'e.g., Paired weekly on state architecture, stabilized top 8 flaky specs, and introduced PR checklists...',
          result: 'e.g., CI pass rate jumped from 74% to 96% and new hires shipped production features in week two...',
        },
      },
      {
        id: 'se-5',
        competency: 'Ambiguity & Delivery',
        question: 'Describe a complex project where requirements were initially vague or shifted midway. How did you bring clarity and keep momentum?',
        whatRecruitersLookFor: 'Proactive stakeholder discovery, incremental milestones, and risk surfacing early.',
        starHints: {
          situation: 'e.g., Asked to unify fragmented partner APIs across three regional subsidiaries...',
          task: 'e.g., Define a single extensible contract without breaking existing partner integrations...',
          action: 'e.g., Interviewed 5 partner leads, prototyped an OpenAPI spec, and rolled out versioned adapters...',
          result: 'e.g., Delivered v1 two weeks ahead of target and cut partner onboarding time from 3 weeks to 4 days...',
        },
      },
    ],
  },
  {
    id: 'product-design',
    label: 'Product & Design',
    summary: 'User discovery, prioritization under constraints, cross-functional alignment, and measurable UX outcomes.',
    questions: [
      {
        id: 'pd-1',
        competency: 'Prioritization & Strategy',
        question: 'Tell me about a time you had to say "no" to a high-profile stakeholder or customer request. How did you justify the trade-off?',
        whatRecruitersLookFor: 'Strategic framing, user/revenue evidence, respectful diplomacy, and alignment around shared goals.',
        starHints: {
          situation: 'e.g., Enterprise sales requested a bespoke workflow builder ahead of our self-serve onboarding revamp...',
          task: 'e.g., Protect roadmap focus on activation while preserving momentum on the enterprise deal...',
          action: 'e.g., Shared funnel drop-off data showing 38% activation loss and co-designed a lightweight template workaround...',
          result: 'e.g., Closed the enterprise deal using templates and lifted self-serve activation by 22% that quarter...',
        },
      },
      {
        id: 'pd-2',
        competency: 'Customer Discovery',
        question: 'Describe a time user research or usability testing proved your initial product or design hypothesis wrong. What changed?',
        whatRecruitersLookFor: 'Ego-free learning, rigorous research habits, rapid iteration, and validation of the new direction.',
        starHints: {
          situation: 'e.g., Designed a multi-tab analytics cockpit assuming SME owners wanted granular filtering...',
          task: 'e.g., Validate comprehension and task completion before engineering committed to the build...',
          action: 'e.g., Ran 9 moderated prototype sessions and observed users skipping filters in favor of weekly cashflow alerts...',
          result: 'e.g., Pivoted to a single summary feed with 3 actionable cards, lifting weekly engagement by 41%...',
        },
      },
      {
        id: 'pd-3',
        competency: 'Cross-Functional Alignment',
        question: 'Give an example of launching a product or redesign where Engineering, Marketing, and Support had competing priorities.',
        whatRecruitersLookFor: 'Clear ownership, shared success metrics, proactive risk mitigation, and smooth launch execution.',
        starHints: {
          situation: 'e.g., Rolling out tiered pricing across web and mobile apps with tight end-of-month billing cutoffs...',
          task: 'e.g., Synchronize feature flags, customer migration comms, and support macros for zero billing surprises...',
          action: 'e.g., Hosted twice-weekly launch standups, created a shared launch checklist, and staged a 10% canary...',
          result: 'e.g., Zero billing escalations at launch and 18% upgrade conversion within the first 30 days...',
        },
      },
      {
        id: 'pd-4',
        competency: 'Accessibility & Craft',
        question: 'Tell me about a complex workflow you simplified dramatically without losing power-user functionality.',
        whatRecruitersLookFor: 'Information architecture mastery, progressive disclosure, and measurable time-on-task reduction.',
        starHints: {
          situation: 'e.g., Candidates abandoned our 7-step profile setup at a 54% drop-off rate...',
          task: 'e.g., Streamline onboarding while still capturing verified work history and role preferences...',
          action: 'e.g., Consolidated into 3 progressive stages, added smart defaults, and moved optional badges post-signup...',
          result: 'e.g., Completion rate increased from 46% to 81% and profile completeness scores rose 29%...',
        },
      },
      {
        id: 'pd-5',
        competency: 'Failure & Recovery',
        question: 'Describe a feature launch or design change that missed its target metrics. How did you diagnose it and what did you do next?',
        whatRecruitersLookFor: 'Accountability, analytical curiosity, willingness to kill or iterate quickly, and durable learning.',
        starHints: {
          situation: 'e.g., Launched an in-app referral banner that generated clicks but almost zero completed invites...',
          task: 'e.g., Identify why users abandoned the referral flow after clicking the CTA...',
          action: 'e.g., Audited session replays, discovered friction requiring manual email entry, and added 1-click share links...',
          result: 'e.g., Referral completion multiplied 3.4x within two weeks and became our #2 organic acquisition channel...',
        },
      },
    ],
  },
  {
    id: 'data-ai',
    label: 'Data & Artificial Intelligence',
    summary: 'Model reliability, data quality rigor, translating complex insights for executives, and production AI impact.',
    questions: [
      {
        id: 'da-1',
        competency: 'Business Impact',
        question: 'Tell me about an analysis or ML model you built that directly changed a major business decision. How did you drive adoption?',
        whatRecruitersLookFor: 'Problem framing beyond accuracy metrics, stakeholder trust building, and tangible ROI.',
        starHints: {
          situation: 'e.g., Operations team relied on static monthly spreadsheets to forecast regional support staffing...',
          task: 'e.g., Build a reliable weekly demand forecast that team leads would actually trust and schedule from...',
          action: 'e.g., Trained a gradient-boosted baseline with explainable seasonality drivers and embedded it in their Slack digest...',
          result: 'e.g., Forecast error dropped from 24% to 7%, saving ~140 overtime hours per month across hubs...',
        },
      },
      {
        id: 'da-2',
        competency: 'Data Quality & Rigor',
        question: 'Describe a time you uncovered a subtle flaw, bias, or pipeline anomaly in data stakeholders were already using.',
        whatRecruitersLookFor: 'Skepticism of clean-looking numbers, forensic investigation, and diplomatic communication of bad news.',
        starHints: {
          situation: 'e.g., Marketing dashboard showed an unexpected 30% conversion surge after an attribution update...',
          task: 'e.g., Verify whether the uplift was real campaign performance or a tracking artifact before budget reallocation...',
          action: 'e.g., Audited raw event timestamps, spotted duplicate mobile SDK fires on app resume, and patched deduplication...',
          result: 'e.g., Prevented $80k in misallocated ad spend and established automated schema & anomaly checks...',
        },
      },
      {
        id: 'da-3',
        competency: 'Executive Communication',
        question: 'Share a time you had to explain statistical uncertainty, model limitations, or AI trade-offs to non-technical leaders.',
        whatRecruitersLookFor: 'Clear analogies, avoiding jargon, tying precision/recall trade-offs to business costs.',
        starHints: {
          situation: 'e.g., Risk committee asked why a fraud classifier could not guarantee zero false declines...',
          task: 'e.g., Align executives on an optimal risk threshold balancing fraud loss vs genuine customer friction...',
          action: 'e.g., Plotted dollar-impact scenarios at three thresholds instead of presenting abstract ROC curves...',
          result: 'e.g., Committee approved a tiered step-up verification threshold cutting false declines by 32%...',
        },
      },
      {
        id: 'da-4',
        competency: 'Productionizing & Latency',
        question: 'Tell me about a time an analytical prototype or model struggled when scaled to production constraints. How did you adapt it?',
        whatRecruitersLookFor: 'Systems awareness, latency/cost optimization, and pragmatic engineering.',
        starHints: {
          situation: 'e.g., Semantic job-matching ranker took 2.8 seconds per search query in staging...',
          task: 'e.g., Bring p95 search latency under 250ms without sacrificing top-5 match relevance...',
          action: 'e.g., Pre-computed candidate embeddings asynchronously, added ANN vector caching, and distilled the reranker...',
          result: 'e.g., Reduced p95 latency to 140ms, lowered inference compute by 60%, and improved apply clicks by 14%...',
        },
      },
      {
        id: 'da-5',
        competency: 'Experimentation Design',
        question: 'Describe a tricky A/B test or evaluation you ran where network effects, small sample size, or noisy metrics complicated the read.',
        whatRecruitersLookFor: 'Experimental discipline, guardrail metrics, and honest interpretation of inconclusive results.',
        starHints: {
          situation: 'e.g., Testing a new recruiter outreach nudge on a marketplace where candidates receive overlapping invites...',
          task: 'e.g., Isolate true lift without user-level spillover skewing control vs treatment...',
          action: 'e.g., Switched to employer-cluster randomization, ran power analysis, and tracked candidate unsubscribe guardrails...',
          result: 'e.g., Detected a clean +9% reply lift with zero spike in unsubscribes, rolling out safely to 100%...',
        },
      },
    ],
  },
  {
    id: 'sales-bd',
    label: 'Sales & Business Development',
    summary: 'Consultative discovery, overcoming late-stage objections, pipeline resilience, and multi-threaded account wins.',
    questions: [
      {
        id: 'sb-1',
        competency: 'Complex Deal Execution',
        question: 'Walk me through the hardest deal you won (or saved from going dark). What unlocked momentum with the buyer?',
        whatRecruitersLookFor: 'Multi-threading, uncovering true executive pain, creative problem-solving, and disciplined follow-through.',
        starHints: {
          situation: 'e.g., A $120k ARR regional logistics prospect stalled in legal review for 5 weeks after champion departure...',
          task: 'e.g., Re-establish executive urgency before quarter-end without resorting to heavy discounting...',
          action: 'e.g., Mapped the CFO and VP Ops priorities, built a 90-day payback model, and ran an executive working session...',
          result: 'e.g., Signed a 2-year agreement at full list rate plus an expansion pilot across two sister branches...',
        },
      },
      {
        id: 'sb-2',
        competency: 'Handling Objections',
        question: 'Tell me about a time a prospect raised a tough pricing or competitor objection mid-cycle. How did you reframe the conversation?',
        whatRecruitersLookFor: 'Curiosity before pitching, value anchoring, and protecting deal margin.',
        starHints: {
          situation: 'e.g., Prospect compared our platform to a legacy tool priced 35% lower per seat...',
          task: 'e.g., Uncover hidden switching/manual costs and justify total value rather than matching price...',
          action: 'e.g., Quantified their current 12 hrs/week of manual reconciliation and offered a phased seat ramp...',
          result: 'e.g., Won the contract at 95% of list price and the customer expanded seats by 40% in month six...',
        },
      },
      {
        id: 'sb-3',
        competency: 'Missed Target & Recovery',
        question: 'Describe a quarter or month where you fell behind quota. What diagnosis did you make and how did you turn performance around?',
        whatRecruitersLookFor: 'Self-awareness, coachability, pipeline math discipline, and decisive behavioral changes.',
        starHints: {
          situation: 'e.g., Reached mid-Q2 at 38% of target due to top-heavy deals slipping out of the quarter...',
          task: 'e.g., Rebuild coverage to 3.5x quota and close faster mid-market opportunities...',
          action: 'e.g., Audited win-rate by industry, focused outbound on high-velocity fintechs, and tightened qualification...',
          result: 'e.g., Closed at 108% of Q2 quota and maintained 115%+ attainment over the next three quarters...',
        },
      },
      {
        id: 'sb-4',
        competency: 'Cross-Team Advocacy',
        question: 'Share an example where you partnered with Product or Customer Success to solve a critical gap for a strategic account.',
        whatRecruitersLookFor: 'Constructive internal influence, realistic expectation setting with buyers, and long-term retention focus.',
        starHints: {
          situation: 'e.g., Key prospect required local compliance audit logs missing from our standard tier...',
          task: 'e.g., Assess feasibility cleanly without promising unscheduled roadmap work...',
          action: 'e.g., Shared aggregated demand from 4 pipeline accounts with PM and co-scoped an export webhook MVP...',
          result: 'e.g., Feature shipped in 5 weeks, unblocking $210k in new ARR across three enterprise accounts...',
        },
      },
      {
        id: 'sb-5',
        competency: 'Territory & Prospecting',
        question: 'Tell me how you broke into a cold territory or greenfield vertical where your brand had little existing recognition.',
        whatRecruitersLookFor: 'Systematic account research, tailored messaging, persistence across channels, and referral leverage.',
        starHints: {
          situation: 'e.g., Assigned an unpenetrated East African retail & FMCG vertical with zero warm logos...',
          task: 'e.g., Generate qualified discovery meetings and establish initial reference customers in 90 days...',
          action: 'e.g., Built custom industry ROI benchmarks, partnered with local trade advisors, and ran targeted micro-events...',
          result: 'e.g., Booked 26 executive demos, closed 5 anchor logos, and built $480k in qualified pipeline...',
        },
      },
    ],
  },
  {
    id: 'finance-accounting',
    label: 'Finance & Accounting',
    summary: 'Controls & audit integrity, cashflow forecasting, variance investigation, and partnering with operating leaders.',
    questions: [
      {
        id: 'fa-1',
        competency: 'Accuracy & Controls',
        question: 'Tell me about a time you spotted a material discrepancy or control gap during close, reconciliation, or audit prep.',
        whatRecruitersLookFor: 'Attention to detail, integrity under deadline pressure, root-cause tracing, and durable control fixes.',
        starHints: {
          situation: 'e.g., Month-end close showed a $42k FX variance in cross-border settlement clearing accounts...',
          task: 'e.g., Trace the root cause before statutory filing without delaying management reporting...',
          action: 'e.g., Reconciled payment gateway batch timestamps vs bank cutoffs and documented a settlement timing rule...',
          result: 'e.g., Resolved the variance cleanly in 2 days and automated daily gateway-to-GL matching...',
        },
      },
      {
        id: 'fa-2',
        competency: 'Financial Modeling & Insights',
        question: 'Describe a forecast or budget model you built that helped leadership navigate uncertainty or reallocate capital effectively.',
        whatRecruitersLookFor: 'Driver-based modeling, scenario sensitivity, clear executive storytelling, and real decision impact.',
        starHints: {
          situation: 'e.g., FX volatility and rising cloud costs squeezed gross margins ahead of annual planning...',
          task: 'e.g., Give the CFO and dept heads rolling 12-month visibility across best/base/downside scenarios...',
          action: 'e.g., Built a driver-based sensitivity model tying hiring pace and infra spend to revenue milestones...',
          result: 'e.g., Leadership adjusted hiring timing early, extending runway by 5 months while protecting core R&D...',
        },
      },
      {
        id: 'fa-3',
        competency: 'Stakeholder Pushback',
        question: 'Tell me about a time you had to enforce a budget constraint or compliance policy with a department head who pushed back.',
        whatRecruitersLookFor: 'Firmness on governance paired with collaborative problem-solving to meet business needs.',
        starHints: {
          situation: 'e.g., Growth lead submitted an unbudgeted agency contract bypassing vendor due diligence...',
          task: 'e.g., Uphold procurement and tax compliance controls without stalling an urgent campaign launch...',
          action: 'e.g., Walked through audit exposure, fast-tracked a 48-hr vendor review, and carved budget from underused tools...',
          result: 'e.g., Campaign launched on time fully compliant, and overall marketing spend stayed within 1% of plan...',
        },
      },
      {
        id: 'fa-4',
        competency: 'Process Automation',
        question: 'Share an example where you streamlined a manual finance or reporting workflow (close, AP/AR, tax, or payroll).',
        whatRecruitersLookFor: 'Operational mindset, error reduction, and scalable documentation.',
        starHints: {
          situation: 'e.g., Monthly close consistently took 11 business days due to manual multi-entity spreadsheet consolidations...',
          task: 'e.g., Cut close duration to under 6 days while improving audit trail completeness...',
          action: 'e.g., Standardized chart-of-accounts mapping, automated intercompany eliminations, and instituted Day-2 lock...',
          result: 'e.g., Reduced close from 11 days to 5 days and eliminated recurring audit adjustments...',
        },
      },
      {
        id: 'fa-5',
        competency: 'Ethical Judgment',
        question: 'Describe a situation where you faced pressure to interpret an accounting rule aggressively or rush sign-off without full evidence.',
        whatRecruitersLookFor: 'Uncompromising ethics, grounding in IFRS/GAAP policy, and clear documentation.',
        starHints: {
          situation: 'e.g., Sales requested recognizing full multi-year upfront revenue on a contract with unfulfilled setup milestones...',
          task: 'e.g., Ensure strict IFRS 15 compliance regardless of end-of-quarter revenue pressure...',
          action: 'e.g., Cited exact performance obligation clauses to leadership and structured compliant milestone billing...',
          result: 'e.g., Passed external audit with zero management-letter findings and set clear deal-desk revenue rules...',
        },
      },
    ],
  },
  {
    id: 'customer-success',
    label: 'Customer Success & Support',
    summary: 'De-escalation, churn prevention, onboarding adoption, and turning customer pain into retention wins.',
    questions: [
      {
        id: 'cs-1',
        competency: 'De-escalation & Trust',
        question: 'Tell me about a time you turned around an angry or at-risk customer who was ready to churn. How did you rebuild confidence?',
        whatRecruitersLookFor: 'Empathy without defensiveness, ownership of a concrete recovery plan, and executive follow-through.',
        starHints: {
          situation: 'e.g., Key mid-market customer suffered two failed payroll exports and threatened cancellation...',
          task: 'e.g., Stabilize their monthly run immediately and restore long-term trust in our support...',
          action: 'e.g., Hopped on a live screen-share within 30 mins, manually validated exports with engineering, and set a 30-day check-in...',
          result: 'e.g., Customer completed payroll error-free, renewed for another year, and raised CSAT from 2/5 to 5/5...',
        },
      },
      {
        id: 'cs-2',
        competency: 'Proactive Retention',
        question: 'Describe how you identified early warning signs of churn before a customer ever complained, and what intervention you led.',
        whatRecruitersLookFor: 'Health-score literacy, proactive outreach, and driving real workflow adoption.',
        starHints: {
          situation: 'e.g., Noticed a 45% drop in active seats across a newly onboarded 80-person client...',
          task: 'e.g., Diagnose adoption blockers 60 days ahead of their quarterly business review...',
          action: 'e.g., Interviewed two team leads, discovered confusion on permissions, and ran a tailored 25-min clinic...',
          result: 'e.g., Weekly active usage rebounded to 88% and the account expanded by 20 seats at renewal...',
        },
      },
      {
        id: 'cs-3',
        competency: 'Volume & Prioritization',
        question: 'Share a time your queue or portfolio spiked unexpectedly. How did you triage competing escalations without dropping quality?',
        whatRecruitersLookFor: 'Calm triage frameworks, clear SLA communication, and macro/self-serve leverage.',
        starHints: {
          situation: 'e.g., Regulatory tax update triggered a 3x ticket surge across 400+ SMB accounts in 48 hours...',
          task: 'e.g., Maintain <2hr first-response for urgent blockers while clearing routine questions cleanly...',
          action: 'e.g., Tagged tickets by business impact, published a 3-minute walkthrough Loom, and deployed shared macros...',
          result: 'e.g., Deflected 35% of inbound repeats via the guide and kept urgent SLA adherence at 97%...',
        },
      },
      {
        id: 'cs-4',
        competency: 'Voice of the Customer',
        question: 'Tell me about a recurring customer friction point you escalated to Product or Engineering that led to a lasting fix.',
        whatRecruitersLookFor: 'Structured pattern synthesis (not anecdotes), quantified ticket volume, and partnership.',
        starHints: {
          situation: 'e.g., Customers kept opening tickets over confusing CSV import validation errors...',
          task: 'e.g., Make the business case for an engineering UX fix rather than endlessly answering how-to tickets...',
          action: 'e.g., Categorized 140 tickets over 6 weeks, calculated support hours burned, and proposed inline row error hints...',
          result: 'e.g., PM prioritized the fix next sprint, cutting import-related support tickets by 68%...',
        },
      },
      {
        id: 'cs-5',
        competency: 'Boundary Setting',
        question: 'Describe a situation where a customer demanded something outside contract scope or SLA. How did you handle it professionally?',
        whatRecruitersLookFor: 'Tactful honesty, offering realistic alternatives, and protecting team bandwidth.',
        starHints: {
          situation: 'e.g., Standard-tier customer asked for custom weekend data migration support reserved for enterprise plans...',
          task: 'e.g., Decline the uncontracted weekend SLA while still helping them hit their Monday go-live...',
          action: 'e.g., Provided a verified pre-flight checklist on Thursday plus a Monday morning live check-in window...',
          result: 'e.g., Customer migrated smoothly on Friday afternoon and later upgraded to an annual growth plan...',
        },
      },
    ],
  },
  {
    id: 'hr-operations',
    label: 'Human Resources & Operations',
    summary: 'Structured hiring, conflict mediation, operational scaling, policy rollouts, and measurable employee/process outcomes.',
    questions: [
      {
        id: 'ho-1',
        competency: 'Conflict Mediation',
        question: 'Tell me about a sensitive interpersonal or cross-team conflict you mediated. How did you ensure fairness and a lasting resolution?',
        whatRecruitersLookFor: 'Active unbiased listening, confidentiality, focusing on behaviors/expectations, and follow-up.',
        starHints: {
          situation: 'e.g., Friction escalated between a regional operations lead and sales over handoff delays...',
          task: 'e.g., De-escalate personal blame and restore a reliable SLA between both teams...',
          action: 'e.g., Held separate 1:1 discovery chats first, then facilitated a structured joint session defining shared handoff rules...',
          result: 'e.g., Escalations dropped to zero and onboarding cycle time improved by 30% over the next quarter...',
        },
      },
      {
        id: 'ho-2',
        competency: 'Hiring Quality & Speed',
        question: 'Describe a hard-to-fill role or hiring surge you led. How did you balance speed with structured candidate assessment?',
        whatRecruitersLookFor: 'Clear scorecards, calibrated interview loops, pipeline analytics, and candidate experience.',
        starHints: {
          situation: 'e.g., Needed to hire 8 bilingual customer specialists and 2 engineers within 6 weeks for a new market launch...',
          task: 'e.g., Hit headcount targets on time without lowering interview bar or burning out hiring managers...',
          action: 'e.g., Built standardized rubric scorecards, batched panel days, and pre-calibrated top-of-funnel screens...',
          result: 'e.g., Filled all 10 roles in 5.5 weeks with 92% offer acceptance and 100% 6-month retention...',
        },
      },
      {
        id: 'ho-3',
        competency: 'Change Management',
        question: 'Share an example of rolling out an unpopular or complex policy or operational process. How did you earn buy-in?',
        whatRecruitersLookFor: 'Transparent "why", early manager enablement, two-way feedback loops, and smooth adoption.',
        starHints: {
          situation: 'e.g., Transitioning a fast-growing remote team onto structured quarterly performance & security reviews...',
          task: 'e.g., Achieve 100% compliance without feeling bureaucratic or eroding morale...',
          action: 'e.g., Piloted templates with 3 team leads, trimmed review forms by half, and hosted live Q&A office hours...',
          result: 'e.g., Reached 98% on-time completion in cycle one and positive eNPS feedback on clarity...',
        },
      },
      {
        id: 'ho-4',
        competency: 'Operational Scaling',
        question: 'Tell me about a broken operational process you redesigned from scratch as the company grew.',
        whatRecruitersLookFor: 'Bottleneck diagnosis, simplicity over over-engineering, SOP documentation, and measurable efficiency.',
        starHints: {
          situation: 'e.g., New-hire equipment and access provisioning regularly slipped past Day 1 across 4 countries...',
          task: 'e.g., Guarantee 100% Day-1 readiness for every remote and hybrid hire...',
          action: 'e.g., Created an automated T-10 day checklist linking HRIS triggers to IT, Finance, and local couriers...',
          result: 'e.g., Day-1 readiness climbed from 62% to 99% and saved Ops ~8 hours per onboarding cohort...',
        },
      },
      {
        id: 'ho-5',
        competency: 'Data-Driven People Decisions',
        question: 'Describe how you used people metrics or operational data to diagnose turnover, bottlenecks, or team engagement risks.',
        whatRecruitersLookFor: 'Connecting metrics to human context, actionable interventions, and privacy/ethical care.',
        starHints: {
          situation: 'e.g., Exit interviews and pulse surveys showed rising 6-month attrition in one regional support pod...',
          task: 'e.g., Pinpoint root causes and stabilize retention within one quarter...',
          action: 'e.g., Correlated tenure churn with shift coverage gaps and introduced structured 30/60/90 coaching & rotation...',
          result: 'e.g., Annualized attrition in that pod fell by 18 percentage points over the following two quarters...',
        },
      },
    ],
  },
];

function inferDefaultCategoryId(targetRole?: string): string {
  const role = (targetRole || '').toLowerCase();
  if (/data|ai|ml|machine learning|analyst|scientist/.test(role)) return 'data-ai';
  if (/product|design|ux|ui|figma|research/.test(role)) return 'product-design';
  if (/sales|business dev|account|growth|bdm|revenue/.test(role)) return 'sales-bd';
  if (/finance|accountant|audit|tax|fp&a|treasury|cfo/.test(role)) return 'finance-accounting';
  if (/customer|support|success|client|service/.test(role)) return 'customer-success';
  if (/hr|human resource|people|talent|operations|ops|recruit/.test(role)) return 'hr-operations';
  return 'software-engineering';
}

function loadDraftsFromStorage(): Record<string, StarDraft> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return {};
}

interface InterviewPrepPanelProps {
  targetRole?: string;
  onOpenMockInterview?: (question?: string) => void;
}

export const InterviewPrepPanel: React.FC<InterviewPrepPanelProps> = ({
  targetRole,
  onOpenMockInterview,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() =>
    inferDefaultCategoryId(targetRole)
  );
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationNonce, setGenerationNonce] = useState<number>(0);
  const [drafts, setDrafts] = useState<Record<string, StarDraft>>(() => loadDraftsFromStorage());
  const [copiedState, setCopiedState] = useState<boolean>(false);

  const selectedCategory = useMemo(
    () =>
      INTERVIEW_CATEGORY_BANK.find((c) => c.id === selectedCategoryId) ||
      INTERVIEW_CATEGORY_BANK[0],
    [selectedCategoryId]
  );

  // Rotate question order slightly when user clicks "Generate Questions" again while preserving all 5
  const questions = useMemo(() => {
    const base = selectedCategory.questions;
    if (generationNonce === 0) return base;
    const shift = generationNonce % base.length;
    return [...base.slice(shift), ...base.slice(0, shift)];
  }, [selectedCategory, generationNonce]);

  const activeQuestion = questions[activeQuestionIdx] || questions[0];
  const draftKey = `${selectedCategory.id}::${activeQuestion.id}`;
  const currentDraft: StarDraft = drafts[draftKey] || {
    situation: '',
    task: '',
    action: '',
    result: '',
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // ignore storage quota errors
    }
  }, [drafts]);

  const handleCategoryChange = (nextCategoryId: string) => {
    setSelectedCategoryId(nextCategoryId);
    setActiveQuestionIdx(0);
    setGenerationNonce(0);
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 260);
  };

  const handleGenerateQuestions = () => {
    setIsGenerating(true);
    setActiveQuestionIdx(0);
    setTimeout(() => {
      setGenerationNonce((n) => n + 1);
      setIsGenerating(false);
    }, 320);
  };

  const updateStarField = (field: keyof Omit<StarDraft, 'updatedAt'>, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [draftKey]: {
        situation: prev[draftKey]?.situation || '',
        task: prev[draftKey]?.task || '',
        action: prev[draftKey]?.action || '',
        result: prev[draftKey]?.result || '',
        [field]: value,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleClearDraft = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[draftKey];
      return next;
    });
  };

  const filledStagesCount = [
    currentDraft.situation,
    currentDraft.task,
    currentDraft.action,
    currentDraft.result,
  ].filter((v) => v.trim().length > 0).length;

  const totalWords = [
    currentDraft.situation,
    currentDraft.task,
    currentDraft.action,
    currentDraft.result,
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleCopyFullAnswer = async () => {
    const compiled = [
      `Category: ${selectedCategory.label}`,
      `Question: ${activeQuestion.question}`,
      '',
      `[S] Situation: ${currentDraft.situation.trim() || '(Not drafted yet)'}`,
      `[T] Task: ${currentDraft.task.trim() || '(Not drafted yet)'}`,
      `[A] Action: ${currentDraft.action.trim() || '(Not drafted yet)'}`,
      `[R] Result: ${currentDraft.result.trim() || '(Not drafted yet)'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(compiled);
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 2200);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const getQuestionDraftProgress = (questionId: string) => {
    const key = `${selectedCategory.id}::${questionId}`;
    const d = drafts[key];
    if (!d) return 0;
    return [d.situation, d.task, d.action, d.result].filter((s) => s.trim().length > 0).length;
  };

  return (
    <div className="space-y-4" data-testid="interview-prep-panel">
      {/* Header & Category Controls */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/90 via-slate-50 to-indigo-50/70 dark:from-[#0D1527] dark:via-[#111C36] dark:to-[#132242] border border-blue-200/80 dark:border-slate-700/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0066CC] dark:text-[#38BDF8]">
              <BookOpen className="w-4 h-4" />
              <span>Behavioral Interview Prep Studio</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              Pick a job category to generate 5 role-specific behavioral questions and structure your answers using the STAR framework.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A284A] border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0 self-start sm:self-center">
            <Layers className="w-3 h-3 text-emerald-500" />
            <span>STAR Method</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="interview-prep-category-select"
              className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
            >
              Job Category
            </label>
            <select
              id="interview-prep-category-select"
              value={selectedCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-[#1A284A] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-[#0066CC] dark:focus:border-[#38BDF8] outline-none cursor-pointer"
            >
              {INTERVIEW_CATEGORY_BANK.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleGenerateQuestions}
            disabled={isGenerating}
            data-testid="generate-behavioral-questions-btn"
            className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#0066CC] hover:bg-[#0052A3] disabled:opacity-60 transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isGenerating ? 'Generating...' : 'Generate 5 Questions'}</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{selectedCategory.summary}</span>
        </div>
      </div>

      {/* Main Split Workspace: Left = 5 Questions List, Right = STAR Response Framework */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 5 Behavioral Questions Column */}
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              5 Behavioral Questions
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              Select to draft
            </span>
          </div>

          <div className="space-y-2" data-testid="behavioral-questions-list">
            {questions.map((q, idx) => {
              const isSelected = idx === activeQuestionIdx;
              const progress = getQuestionDraftProgress(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveQuestionIdx(idx)}
                  data-testid={`behavioral-question-item-${idx}`}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-[#1A284A] border-[#0066CC] dark:border-[#38BDF8] shadow-xs'
                      : 'bg-white dark:bg-[#0D1527] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isSelected
                            ? 'bg-[#0066CC] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Q{idx + 1}
                      </span>
                      <span className="text-[10px] font-bold text-[#0066CC] dark:text-[#38BDF8] uppercase tracking-wide">
                        {q.competency}
                      </span>
                    </div>
                    {progress === 4 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Complete</span>
                      </span>
                    ) : progress > 0 ? (
                      <span className="text-[10px] font-mono font-semibold text-amber-600 dark:text-amber-400">
                        {progress}/4 STAR
                      </span>
                    ) : (
                      <ChevronRight
                        className={`w-3.5 h-3.5 ${
                          isSelected ? 'text-[#0066CC] dark:text-[#38BDF8]' : 'text-slate-400'
                        }`}
                      />
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-3">
                    {q.question}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Structured STAR Response Drafting Framework */}
        <div
          className="lg:col-span-7 p-4 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 space-y-3.5"
          data-testid="star-framework-editor"
        >
          {/* Active Question Banner & Rubric */}
          <div className="space-y-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8]">
                Q{activeQuestionIdx + 1} · {activeQuestion.competency}
              </span>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {filledStagesCount}/4 sections · {totalWords} words
                </span>
              </div>
            </div>

            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {activeQuestion.question}
            </h4>

            <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/40 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">What interviewers look for: </span>
                <span>{activeQuestion.whatRecruitersLookFor}</span>
              </div>
            </div>
          </div>

          {/* STAR Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>STAR Response Drafting Framework</span>
              <span>{Math.round((filledStagesCount / 4) * 100)}% Structured</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0066CC] to-emerald-500 transition-all duration-300"
                style={{ width: `${(filledStagesCount / 4) * 100}%` }}
              />
            </div>
          </div>

          {/* 4 STAR Input Stages */}
          <div className="space-y-3">
            {/* S - Situation */}
            <div className="space-y-1">
              <label
                htmlFor="star-situation"
                className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-950 text-[#0066CC] dark:text-[#38BDF8] font-mono text-[11px] font-extrabold inline-flex items-center justify-center">
                    S
                  </span>
                  <span>Situation — Context & Stakes</span>
                </span>
                <span className="text-[10px] font-normal text-slate-400">15–20% of answer</span>
              </label>
              <textarea
                id="star-situation"
                rows={2}
                value={currentDraft.situation}
                onChange={(e) => updateStarField('situation', e.target.value)}
                placeholder={activeQuestion.starHints.situation}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#0066CC] dark:focus:border-[#38BDF8] outline-none resize-y"
              />
            </div>

            {/* T - Task */}
            <div className="space-y-1">
              <label
                htmlFor="star-task"
                className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-extrabold inline-flex items-center justify-center">
                    T
                  </span>
                  <span>Task — Your Specific Responsibility</span>
                </span>
                <span className="text-[10px] font-normal text-slate-400">10–15% of answer</span>
              </label>
              <textarea
                id="star-task"
                rows={2}
                value={currentDraft.task}
                onChange={(e) => updateStarField('task', e.target.value)}
                placeholder={activeQuestion.starHints.task}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#0066CC] dark:focus:border-[#38BDF8] outline-none resize-y"
              />
            </div>

            {/* A - Action */}
            <div className="space-y-1">
              <label
                htmlFor="star-action"
                className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 font-mono text-[11px] font-extrabold inline-flex items-center justify-center">
                    A
                  </span>
                  <span>Action — Concrete Steps & Decisions ("I", not just "We")</span>
                </span>
                <span className="text-[10px] font-normal text-slate-400">45–50% of answer</span>
              </label>
              <textarea
                id="star-action"
                rows={3}
                value={currentDraft.action}
                onChange={(e) => updateStarField('action', e.target.value)}
                placeholder={activeQuestion.starHints.action}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#0066CC] dark:focus:border-[#38BDF8] outline-none resize-y"
              />
            </div>

            {/* R - Result */}
            <div className="space-y-1">
              <label
                htmlFor="star-result"
                className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-extrabold inline-flex items-center justify-center">
                    R
                  </span>
                  <span>Result — Quantified Outcome & Lesson</span>
                </span>
                <span className="text-[10px] font-normal text-slate-400">20% of answer</span>
              </label>
              <textarea
                id="star-result"
                rows={2}
                value={currentDraft.result}
                onChange={(e) => updateStarField('result', e.target.value)}
                placeholder={activeQuestion.starHints.result}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#0066CC] dark:focus:border-[#38BDF8] outline-none resize-y"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyFullAnswer}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-[#1A284A] hover:bg-slate-200 dark:hover:bg-[#223561] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {copiedState ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied STAR Draft</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8]" />
                    <span>Copy Full Answer</span>
                  </>
                )}
              </button>

              {filledStagesCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearDraft}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Clear draft for this question"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {onOpenMockInterview && (
              <button
                type="button"
                onClick={() => onOpenMockInterview(activeQuestion.question)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Practice in Mock Interview</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

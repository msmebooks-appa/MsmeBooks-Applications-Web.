import { BusinessModule } from '../types';

export const EXPERT_SUPPORT_CATEGORY_ID = 'expert_support';
export const EXPERT_SUPPORT_CATEGORY_NAME = 'Expert Support';

export const EXPERT_SUPPORT_MODULES: BusinessModule[] = [
  {
    id: 'mod-sup-priority-24-7',
    name: 'Priority 24/7 Ticketing',
    category: EXPERT_SUPPORT_CATEGORY_NAME,
    categoryId: EXPERT_SUPPORT_CATEGORY_ID,
    iconName: 'Headphones',
    shortDescription: 'Round-the-clock priority engineering & accounting ticket queue with <15 min SLA response.',
    fullDescription: 'Guarantee uninterrupted POS and finance operations across nights, weekends, and month-end closes with 24/7 priority ticketing, direct WhatsApp escalation, and live screen-share diagnostics.',
    keyFeatures: ['15-Minute Priority SLA', '24/7 Weekend & Holiday Coverage', 'Live Screen-Share Triage', 'Dedicated WhatsApp Hotline'],
    regularPriceMonthly: 12000,
    regularPriceAnnual: 115200,
    active: true,
    isPopular: true,
    statusLabel: 'Verified',
    badge: 'Popular',
  },
  {
    id: 'mod-sup-success-manager',
    name: 'Dedicated Success Manager',
    category: EXPERT_SUPPORT_CATEGORY_NAME,
    categoryId: EXPERT_SUPPORT_CATEGORY_ID,
    iconName: 'UserCheck',
    shortDescription: 'Named African ERP advisor leading quarterly health reviews, staff training, and rollout.',
    fullDescription: 'Partner with a dedicated MsmeBooks Customer Success Manager who oversees branch rollouts, trains new cashiers and accountants, optimizes tax workflows, and conducts quarterly KPI reviews.',
    keyFeatures: ['Named ERP Implementation Advisor', 'Quarterly Business Health Audits', 'Unlimited Staff Refresher Training', 'New Branch Rollout Playbooks'],
    regularPriceMonthly: 18500,
    regularPriceAnnual: 177600,
    active: true,
    statusLabel: 'Enterprise-Ready',
    badge: 'Enterprise',
  },
  {
    id: 'mod-sup-custom-consulting',
    name: 'Custom Integration Consulting',
    category: EXPERT_SUPPORT_CATEGORY_NAME,
    categoryId: EXPERT_SUPPORT_CATEGORY_ID,
    iconName: 'Code',
    shortDescription: 'Bespoke API engineering, legacy ERP data migration, and custom tax/bank connectors.',
    fullDescription: 'Work directly with senior MsmeBooks solutions architects to build bespoke webhooks, migrate complex multi-year legacy ERP databases, or integrate proprietary warehouse hardware and banking APIs.',
    keyFeatures: ['Senior Solutions Architect Hours', 'Legacy Tally/Sage/SAP Migration', 'Custom REST & Webhook Bridges', 'Hardware & Scale Driver Setup'],
    regularPriceMonthly: 24000,
    regularPriceAnnual: 230400,
    active: true,
    statusLabel: 'Enterprise-Ready',
    badge: 'Enterprise',
  },
];

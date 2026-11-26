import nigeriaFounderImg from '../assets/images/story_nigeria_logistics_founder_1795469424917.jpg';
import kenyaFounderImg from '../assets/images/story_kenya_agritech_founder_1795469425142.jpg';
import ghanaFounderImg from '../assets/images/story_ghana_manufacturing_ceo_1795469426583.jpg';
import southAfricaFounderImg from '../assets/images/story_southafrica_hospitality_owner_1795469426772.jpg';
import ivoryCoastFounderImg from '../assets/images/story_ivorycoast_trade_director_1795469426504.jpg';

export type StoryRegionFilter =
  | 'All'
  | 'West Africa'
  | 'East Africa'
  | 'Southern Africa'
  | 'Francophone';

export interface RegionalInterviewStory {
  id: string;
  region: Exclude<StoryRegionFilter, 'All'>;
  founderName: string;
  role: string;
  company: string;
  city: string;
  country: string;
  countryFlag: string;
  industry: string;
  teamSize: string;
  portrait: string;
  portraitAlt: string;
  authorityBadge: string;
  headlineMetric: string;
  headlineLabel: string;
  interview: {
    beforeQuestion: string;
    beforeAnswer: string;
    afterQuestion: string;
    afterAnswer: string;
  };
  journeyStats: {
    label: string;
    before: string;
    after: string;
  }[];
}

export const REGIONAL_INTERVIEW_STORIES: RegionalInterviewStory[] = [
  {
    id: 'adebayo-logistics',
    region: 'West Africa',
    founderName: 'Tunde Adebayo',
    role: 'Managing Director',
    company: 'Adebayo Freight & Logistics Ltd',
    city: 'Lagos',
    country: 'Nigeria',
    countryFlag: '🇳🇬',
    industry: 'Cold-Chain & Haulage',
    teamSize: '42 Staff · 36 Trucks',
    portrait: nigeriaFounderImg,
    portraitAlt: 'Tunde Adebayo standing inside the Adebayo Logistics freight warehouse in Lagos',
    authorityBadge: 'FIRS VAT & WHT Compliant',
    headlineMetric: '4 Days',
    headlineLabel: 'Year-end close (down from 8 months)',
    interview: {
      beforeQuestion: 'What broke down with manual bookkeeping?',
      beforeAnswer:
        'Drivers mailed crumpled diesel receipts weeks late while Excel sheets mismatched Zenith and Access deposits. Our prior-year books stayed open eight months into the new year, freezing a ₦120M bank fleet loan.',
      afterQuestion: 'How did automated compliance change things?',
      afterAnswer:
        'Mobile receipt capture and live bank feeds reconcile 99% of trips daily. FIRS Withholding Tax credit notes balance automatically, and our external auditor now signs off FY accounts in four days.',
    },
    journeyStats: [
      { label: 'Year-End Close', before: '8 months', after: '4 days' },
      { label: 'FIRS Penalties', before: '₦3.4M/yr', after: '₦0' },
      { label: 'Credit Line', before: 'Blocked', after: '₦120M approved' },
    ],
  },
  {
    id: 'agriflora-kenya',
    region: 'East Africa',
    founderName: 'Wanjiku Kamau',
    role: 'Co-Founder & CEO',
    company: 'Agri-Flora Exports Ltd',
    city: 'Nairobi',
    country: 'Kenya',
    countryFlag: '🇰🇪',
    industry: 'Agri-Processing & Export',
    teamSize: '65 Staff · 120 Outgrowers',
    portrait: kenyaFounderImg,
    portraitAlt: 'Wanjiku Kamau holding a tablet inside the Agri-Flora Exports packhouse in Nairobi',
    authorityBadge: 'KRA eTIMS & M-Pesa Synced',
    headlineMetric: '99.4%',
    headlineLabel: 'M-Pesa & bank auto-reconciliation',
    interview: {
      beforeQuestion: 'Where did spreadsheets fail your export team?',
      beforeAnswer:
        'We pay 120 rural growers via M-Pesa Till every week. Without valid eTIMS invoice links, KRA disallowed nearly KES 2.1M in deductible farm input costs during our mid-year review.',
      afterQuestion: 'What changed after switching to MsmeBooks?',
      afterAnswer:
        'M-Pesa settlements sync directly into our Equity Bank ledger and attach supplier PIN proofs automatically. With clean audited financials, we unlocked a $350K European export facility.',
    },
    journeyStats: [
      { label: 'M-Pesa Match', before: '61% manual', after: '99.4% auto' },
      { label: 'Input VAT Claims', before: 'Disallowed', after: '100% verified' },
      { label: 'Export Volume', before: '15 t/mo', after: '48 t/mo' },
    ],
  },
  {
    id: 'akwa-packaging-ghana',
    region: 'West Africa',
    founderName: 'Kwame Boateng',
    role: 'Chief Executive Officer',
    company: 'Akwa Packaging & Print Ltd',
    city: 'Accra',
    country: 'Ghana',
    countryFlag: '🇬🇭',
    industry: 'Industrial Packaging',
    teamSize: '28 Staff · 2 Plants',
    portrait: ghanaFounderImg,
    portraitAlt: 'Kwame Boateng standing beside print presses inside Akwa Packaging workshop in Accra',
    authorityBadge: 'GRA VAT & Levy Automated',
    headlineMetric: '0 Fines',
    headlineLabel: 'Across 8 consecutive quarterly GRA filings',
    interview: {
      beforeQuestion: 'What triggered your move away from Excel?',
      beforeAnswer:
        'Two production sites meant duplicated paper purchase orders and missed monthly GRA VAT cutoffs. Twice we discovered unremitted withholding levies only when penalty notices arrived.',
      afterQuestion: 'How has MsmeBooks helped you scale?',
      afterAnswer:
        'Every raw material invoice and cedi/dollar import duty flows into one branch-segmented P&L. Our accountant reviews GRA schedules remotely, and we expanded into nine West African export markets.',
    },
    journeyStats: [
      { label: 'Monthly Close', before: '19 days', after: '48 hours' },
      { label: 'GRA Default Fines', before: 'Frequent', after: '0 fines' },
      { label: 'Gross Margin', before: 'Estimated', after: '54.2% tracked' },
    ],
  },
  {
    id: 'tableview-hospitality-sa',
    region: 'Southern Africa',
    founderName: 'Nomsa Dlamini',
    role: 'Managing Partner',
    company: 'Tableview Sanctuary Lodges',
    city: 'Cape Town',
    country: 'South Africa',
    countryFlag: '🇿🇦',
    industry: 'Hospitality & Eco-Tourism',
    teamSize: '58 Staff · 4 Properties',
    portrait: southAfricaFounderImg,
    portraitAlt: 'Nomsa Dlamini seated with a laptop in a sunlit Cape Town lodge lounge',
    authorityBadge: 'SARS PAYE & VAT Ready',
    headlineMetric: 'R180K',
    headlineLabel: 'Saved annually in audit & overtime fees',
    interview: {
      beforeQuestion: 'Why was year-end closing so painful before?',
      beforeAnswer:
        'Four remote lodges ran separate petty cash tins and seasonal staff rosters. Reconciling FNB card settlements with SARS PAYE and tourist VAT took our outside bookkeeper three weeks every quarter.',
      afterQuestion: 'What does automated compliance look like today?',
      afterAnswer:
        'Lodge managers snap supplier slips on their phones, and our Johannesburg CA signs off adjusting journals inside MsmeBooks each week. We know our six-month cash runway before low season hits.',
    },
    journeyStats: [
      { label: 'Audit Prep Cost', before: 'R210K/yr', after: 'R30K/yr' },
      { label: 'Petty Cash Gap', before: '±6.4%', after: '0.00%' },
      { label: 'Properties', before: '2 lodges', after: '4 lodges' },
    ],
  },
  {
    id: 'lagune-distribution-ci',
    region: 'Francophone',
    founderName: 'Yao Kouadio',
    role: 'Directeur Général',
    company: 'Lagune Distribution SARL',
    city: 'Abidjan',
    country: "Côte d'Ivoire",
    countryFlag: '🇨🇮',
    industry: 'Wholesale FMCG Trade',
    teamSize: '34 Staff · 6 Depots',
    portrait: ivoryCoastFounderImg,
    portraitAlt: 'Yao Kouadio in a bright glass executive office overlooking Abidjan',
    authorityBadge: 'DGI & SYSCOHADA Aligned',
    headlineMetric: '6 Depots',
    headlineLabel: 'Unified on Wave, Orange Money & bank feeds',
    interview: {
      beforeQuestion: 'What compliance hurdles slowed down growth?',
      beforeAnswer:
        'Retailers paid us across Wave, Orange Money, and bank transfers in CFA francs. Matching thousands of mobile receipts manually left our DGI declarations vulnerable to errors every quarter.',
      afterQuestion: 'How did MsmeBooks bridge operations and finance?',
      afterAnswer:
        'Our sales reps and accounting firm work in French inside the same ledger. Wave and bank feeds auto-match daily, letting us double depot capacity from three to six locations without adding headcount.',
    },
    journeyStats: [
      { label: 'MoMo Sync', before: '3 weeks lag', after: 'Same day' },
      { label: 'DGI Filing Prep', before: '12 days', after: '90 mins' },
      { label: 'Active Depots', before: '3 sites', after: '6 sites' },
    ],
  },
];

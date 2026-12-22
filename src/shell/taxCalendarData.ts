/**
 * Statutory tax calendar data shown in the GlobalHeader tax calendar modal.
 *
 * Deadlines are general guidance for the most common filings (standard-year,
 * monthly filers). Authorities change rules often, so treat these as reminders,
 * not tax advice.
 */

export type TaxRegion =
  | 'West Africa'
  | 'East Africa'
  | 'Southern Africa'
  | 'North Africa'
  | 'Central Africa'
  | 'Global';

export const AFRICAN_TAX_REGIONS: TaxRegion[] = [
  'West Africa',
  'East Africa',
  'Southern Africa',
  'North Africa',
  'Central Africa',
];

export interface TaxDeadlineItem {
  tax: string;
  due: string;
  dayOfMonth?: number;
}

export interface TaxCountryEntry {
  id: string;
  country: string;
  region: TaxRegion;
  flag: string;
  authority: string;
  deadlines: TaxDeadlineItem[];
}

export const TAX_CALENDAR_ENTRIES: TaxCountryEntry[] = [
  /* ------------------------------ West Africa ------------------------------ */
  {
    id: 'ng',
    country: 'Nigeria',
    region: 'West Africa',
    flag: '🇳🇬',
    authority: 'FIRS TaxPro-Max & State IRS',
    deadlines: [
      { tax: 'PAYE Remittance', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Monthly VAT (7.5%) & WHT Filing', due: '21st of every month', dayOfMonth: 21 },
      { tax: 'Company Income Tax (CIT)', due: '6 months after financial year-end' },
    ],
  },
  {
    id: 'gh',
    country: 'Ghana',
    region: 'West Africa',
    flag: '🇬🇭',
    authority: 'Ghana Revenue Authority (GRA)',
    deadlines: [
      { tax: 'PAYE & Withholding Tax', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'VAT, NHIL & GETFund Levies', due: 'Last working day of following month', dayOfMonth: 28 },
      { tax: 'Annual Corporate Tax Return', due: '4 months after accounting year-end' },
    ],
  },
  {
    id: 'ci',
    country: "Côte d'Ivoire",
    region: 'West Africa',
    flag: '🇨🇮',
    authority: 'DGI • SYSCOHADA',
    deadlines: [
      { tax: 'TVA (18%) & Payroll Taxes (ITS/CNPS)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'BIC / Corporate Tax Installments', due: '15th of Apr, Jun, Sep' },
      { tax: 'États Financiers SYSCOHADA', due: '30th May / 30th June annually' },
    ],
  },
  {
    id: 'sn',
    country: 'Senegal',
    region: 'West Africa',
    flag: '🇸🇳',
    authority: 'DGID • e-Tax Senegal',
    deadlines: [
      { tax: 'TVA (18%) & BRS Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Deductions (IR / TRIMF / IPRES)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS)', due: '30th April annually' },
    ],
  },
  {
    id: 'bj',
    country: 'Benin',
    region: 'West Africa',
    flag: '🇧🇯',
    authority: 'DGI Bénin • e-Services',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Payroll Tax (ITS) & Social Contributions', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'bf',
    country: 'Burkina Faso',
    region: 'West Africa',
    flag: '🇧🇫',
    authority: 'DGI • eSINTAX',
    deadlines: [
      { tax: 'Payroll Tax (IUTS) Withholding', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Monthly TVA (18%) Return', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'cv',
    country: 'Cabo Verde',
    region: 'West Africa',
    flag: '🇨🇻',
    authority: 'DNRE • e-Tax Cabo Verde',
    deadlines: [
      { tax: 'Monthly IVA (15%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Withholding (IRPS)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Income Tax (IRPC) Return', due: 'By end of May annually' },
    ],
  },
  {
    id: 'gm',
    country: 'The Gambia',
    region: 'West Africa',
    flag: '🇬🇲',
    authority: 'Gambia Revenue Authority (GRA)',
    deadlines: [
      { tax: 'PAYE Remittance', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly VAT (15%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Income Tax Return', due: '3 months after year-end' },
    ],
  },
  {
    id: 'gn',
    country: 'Guinea',
    region: 'West Africa',
    flag: '🇬🇳',
    authority: 'DNI Guinée',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (RTS) & VF', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'gw',
    country: 'Guinea-Bissau',
    region: 'West Africa',
    flag: '🇬🇼',
    authority: 'DGCI Guiné-Bissau',
    deadlines: [
      { tax: 'Monthly Sales Tax / IVA Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Industrial Tax Return', due: 'Per DGCI annual calendar' },
    ],
  },
  {
    id: 'lr',
    country: 'Liberia',
    region: 'West Africa',
    flag: '🇱🇷',
    authority: 'Liberia Revenue Authority (LRA)',
    deadlines: [
      { tax: 'PAYE & Withholding Remittance', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Monthly GST / VAT Return', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Annual Income Tax Return', due: '31st March annually' },
    ],
  },
  {
    id: 'ml',
    country: 'Mali',
    region: 'West Africa',
    flag: '🇲🇱',
    authority: 'DGI Mali • e-Impôts',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (ITS) & Contributions', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'mr',
    country: 'Mauritania',
    region: 'West Africa',
    flag: '🇲🇷',
    authority: 'DGI Mauritanie',
    deadlines: [
      { tax: 'Monthly TVA (16%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (ITS) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '31st March annually' },
    ],
  },
  {
    id: 'ne',
    country: 'Niger',
    region: 'West Africa',
    flag: '🇳🇪',
    authority: 'DGI Niger • e-SISIC',
    deadlines: [
      { tax: 'Payroll Tax (ITS) Withholding', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Monthly TVA (19%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (ISB) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'sl',
    country: 'Sierra Leone',
    region: 'West Africa',
    flag: '🇸🇱',
    authority: 'National Revenue Authority (NRA)',
    deadlines: [
      { tax: 'PAYE Remittance', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly GST (15%) Return', due: 'Last day of following month', dayOfMonth: 28 },
      { tax: 'Annual Income Tax Return', due: '4 months after year-end' },
    ],
  },
  {
    id: 'tg',
    country: 'Togo',
    region: 'West Africa',
    flag: '🇹🇬',
    authority: 'Office Togolais des Recettes (OTR)',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (IRPP/TS) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },

  /* ------------------------------ East Africa ------------------------------ */
  {
    id: 'ke',
    country: 'Kenya',
    region: 'East Africa',
    flag: '🇰🇪',
    authority: 'KRA eTIMS & iTax',
    deadlines: [
      { tax: 'PAYE, NSSF & SHA Remittance', due: '9th of every month', dayOfMonth: 9 },
      { tax: 'VAT (16%) & Excise Duty Returns', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Annual Corporate Tax Return', due: 'Last day of 6th month post year-end' },
    ],
  },
  {
    id: 'rw',
    country: 'Rwanda',
    region: 'East Africa',
    flag: '🇷🇼',
    authority: 'RRA EBM v2 Portal',
    deadlines: [
      { tax: 'PAYE, RSSB & Monthly VAT (18%)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Withholding Tax (15%)', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Income Tax', due: '31st March annually' },
    ],
  },
  {
    id: 'ug',
    country: 'Uganda',
    region: 'East Africa',
    flag: '🇺🇬',
    authority: 'URA EFRIS Portal',
    deadlines: [
      { tax: 'PAYE, NSSF & Monthly VAT (18%)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Local Service & WHT Returns', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Annual Final Income Tax', due: '6 months after year-end' },
    ],
  },
  {
    id: 'tz',
    country: 'Tanzania',
    region: 'East Africa',
    flag: '🇹🇿',
    authority: 'TRA VFD & EFDMS',
    deadlines: [
      { tax: 'PAYE & Skills Development Levy (SDL)', due: '7th of every month', dayOfMonth: 7 },
      { tax: 'Monthly VAT Return (18%)', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Final Corporate Tax Return', due: '6 months after accounting period' },
    ],
  },
  {
    id: 'et',
    country: 'Ethiopia',
    region: 'East Africa',
    flag: '🇪🇹',
    authority: 'Ministry of Revenues (MOR)',
    deadlines: [
      { tax: 'VAT (15%), PAYE & Pension Filing', due: '30th of every month', dayOfMonth: 30 },
      { tax: 'Withholding Tax Remittance', due: '30th of following month', dayOfMonth: 30 },
      { tax: 'Annual Business Profit Tax', due: '4 months post fiscal year-end' },
    ],
  },
  {
    id: 'zm',
    country: 'Zambia',
    region: 'East Africa',
    flag: '🇿🇲',
    authority: 'ZRA Smart Invoice',
    deadlines: [
      { tax: 'PAYE & NAPSA Contributions', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'VAT Return (16%) & WHT', due: '18th of every month', dayOfMonth: 18 },
      { tax: 'Annual Income Tax Return', due: '21st June annually' },
    ],
  },
  {
    id: 'zw',
    country: 'Zimbabwe',
    region: 'East Africa',
    flag: '🇿🇼',
    authority: 'ZIMRA • TaRMS',
    deadlines: [
      { tax: 'PAYE Remittance', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'VAT (15.5%) Return', due: '25th of following month', dayOfMonth: 25 },
      { tax: 'Quarterly Payment Dates (QPDs)', due: '25th Mar, Jun, Sep & 20th Dec' },
    ],
  },
  {
    id: 'mw',
    country: 'Malawi',
    region: 'East Africa',
    flag: '🇲🇼',
    authority: 'Malawi Revenue Authority (MRA)',
    deadlines: [
      { tax: 'PAYE Remittance', due: '14th of every month', dayOfMonth: 14 },
      { tax: 'Monthly VAT (16.5%) Return', due: '25th of every month', dayOfMonth: 25 },
      { tax: 'Annual Income Tax Return', due: '6 months after year-end' },
    ],
  },
  {
    id: 'mz',
    country: 'Mozambique',
    region: 'East Africa',
    flag: '🇲🇿',
    authority: 'Autoridade Tributária (AT)',
    deadlines: [
      { tax: 'Payroll Withholding (IRPS)', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Monthly IVA (16%) Return', due: 'Last day of following month', dayOfMonth: 28 },
      { tax: 'Annual Corporate Tax (Modelo 22)', due: 'By end of May annually' },
    ],
  },
  {
    id: 'mg',
    country: 'Madagascar',
    region: 'East Africa',
    flag: '🇲🇬',
    authority: 'DGI Madagascar • e-Hetra',
    deadlines: [
      { tax: 'Payroll Tax (IRSA) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly TVA (20%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Income Tax (IR) Return', due: '15th May annually' },
    ],
  },
  {
    id: 'mu',
    country: 'Mauritius',
    region: 'East Africa',
    flag: '🇲🇺',
    authority: 'Mauritius Revenue Authority (MRA)',
    deadlines: [
      { tax: 'VAT (15%) Return', due: '20th of following month', dayOfMonth: 20 },
      { tax: 'PAYE & CSG Contributions', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Annual Corporate Tax Return', due: '6 months after year-end' },
    ],
  },
  {
    id: 'sc',
    country: 'Seychelles',
    region: 'East Africa',
    flag: '🇸🇨',
    authority: 'Seychelles Revenue Commission (SRC)',
    deadlines: [
      { tax: 'Income & Non-Monetary Benefits Tax', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'VAT (15%) Return', due: '28th of following month', dayOfMonth: 28 },
      { tax: 'Annual Business Tax Return', due: '31st March annually' },
    ],
  },
  {
    id: 'bi',
    country: 'Burundi',
    region: 'East Africa',
    flag: '🇧🇮',
    authority: 'Office Burundais des Recettes (OBR)',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (IRE) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Income Tax Return', due: '31st March annually' },
    ],
  },
  {
    id: 'km',
    country: 'Comoros',
    region: 'East Africa',
    flag: '🇰🇲',
    authority: 'AGID Comores',
    deadlines: [
      { tax: 'Consumption Tax (TC) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Profit Tax Return', due: 'Per AGID annual calendar' },
    ],
  },
  {
    id: 'dj',
    country: 'Djibouti',
    region: 'East Africa',
    flag: '🇩🇯',
    authority: 'Direction des Impôts (DID)',
    deadlines: [
      { tax: 'Monthly TVA (10%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (ITS) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Profit Tax Return', due: 'Per DID annual calendar' },
    ],
  },
  {
    id: 'er',
    country: 'Eritrea',
    region: 'East Africa',
    flag: '🇪🇷',
    authority: 'Inland Revenue Department (IRD)',
    deadlines: [
      { tax: 'Payroll Income Tax Withholding', due: 'Monthly, after payroll' },
      { tax: 'Sales Tax Return', due: 'Monthly' },
      { tax: 'Annual Business Profit Tax', due: '4 months after year-end' },
    ],
  },
  {
    id: 'so',
    country: 'Somalia',
    region: 'East Africa',
    flag: '🇸🇴',
    authority: 'Ministry of Finance • Inland Revenue',
    deadlines: [
      { tax: 'Payroll Income Tax Withholding', due: 'Monthly, after payroll' },
      { tax: 'Sales Tax Return', due: 'Monthly' },
      { tax: 'Annual Corporate Income Tax', due: 'Per Inland Revenue calendar' },
    ],
  },
  {
    id: 'ss',
    country: 'South Sudan',
    region: 'East Africa',
    flag: '🇸🇸',
    authority: 'National Revenue Authority (NRA)',
    deadlines: [
      { tax: 'Personal Income Tax (PAYE)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Sales Tax Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Business Profit Tax', due: 'Per NRA annual calendar' },
    ],
  },

  /* ---------------------------- Southern Africa ---------------------------- */
  {
    id: 'za',
    country: 'South Africa',
    region: 'Southern Africa',
    flag: '🇿🇦',
    authority: 'SARS eFiling',
    deadlines: [
      { tax: 'EMP201 (PAYE, UIF, SDL)', due: '7th of every month', dayOfMonth: 7 },
      { tax: 'VAT201 Electronic Filing', due: '25th / last business day of following month', dayOfMonth: 25 },
      { tax: 'Provisional Tax (IRP6)', due: '6 months & end of tax year' },
    ],
  },
  {
    id: 'bw',
    country: 'Botswana',
    region: 'Southern Africa',
    flag: '🇧🇼',
    authority: 'BURS • e-Services',
    deadlines: [
      { tax: 'PAYE Remittance', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'VAT Return', due: '25th of following month', dayOfMonth: 25 },
      { tax: 'Annual Company Tax Return', due: '4 months after year-end' },
    ],
  },
  {
    id: 'na',
    country: 'Namibia',
    region: 'Southern Africa',
    flag: '🇳🇦',
    authority: 'NamRA • ITAS',
    deadlines: [
      { tax: 'PAYE Remittance', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'VAT (15%) Return (bi-monthly)', due: '25th after each 2-month period', dayOfMonth: 25 },
      { tax: 'Annual Company Tax Return', due: '7 months after year-end' },
    ],
  },
  {
    id: 'sz',
    country: 'Eswatini',
    region: 'Southern Africa',
    flag: '🇸🇿',
    authority: 'Eswatini Revenue Service (ERS)',
    deadlines: [
      { tax: 'PAYE Remittance', due: '7th of every month', dayOfMonth: 7 },
      { tax: 'VAT (15%) Return', due: '20th of following month', dayOfMonth: 20 },
      { tax: 'Annual Company Tax Return', due: '4 months after year-end' },
    ],
  },
  {
    id: 'ls',
    country: 'Lesotho',
    region: 'Southern Africa',
    flag: '🇱🇸',
    authority: 'Revenue Services Lesotho (RSL)',
    deadlines: [
      { tax: 'PAYE Remittance', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'VAT (15%) Return', due: '20th of following month', dayOfMonth: 20 },
      { tax: 'Annual Company Tax Return', due: 'Per RSL annual calendar' },
    ],
  },

  /* ----------------------------- North Africa ------------------------------ */
  {
    id: 'eg',
    country: 'Egypt',
    region: 'North Africa',
    flag: '🇪🇬',
    authority: 'ETA e-Invoicing Portal',
    deadlines: [
      { tax: 'Monthly VAT Return (14%)', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Salary Tax & Social Insurance', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Corporate Income Tax (CIT)', due: '4 months after fiscal year-end' },
    ],
  },
  {
    id: 'ma',
    country: 'Morocco',
    region: 'North Africa',
    flag: '🇲🇦',
    authority: 'DGI Simpl-TVA / Simpl-IR',
    deadlines: [
      { tax: 'Monthly VAT (TVA 20%) Filing', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Payroll IR & CNSS Contributions', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Corporate Tax (IS) Declaration', due: '3 months after fiscal year-end' },
    ],
  },
  {
    id: 'dz',
    country: 'Algeria',
    region: 'North Africa',
    flag: '🇩🇿',
    authority: 'DGI • Jibayatic',
    deadlines: [
      { tax: 'Monthly G50 (TVA 19% & IRG Payroll)', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Corporate Tax (IBS) Installments', due: 'Mar, Jun & Nov (G50)' },
      { tax: 'Annual Corporate Tax (IBS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'tn',
    country: 'Tunisia',
    region: 'North Africa',
    flag: '🇹🇳',
    authority: 'DGI • Tej / e-Déclaration',
    deadlines: [
      { tax: 'Monthly TVA (19%) & Withholding', due: '28th of every month (companies)', dayOfMonth: 28 },
      { tax: 'Corporate Tax Installments', due: '28th Jun, Sep & Dec' },
      { tax: 'Annual Corporate Tax (IS) Return', due: '25th March annually' },
    ],
  },
  {
    id: 'ly',
    country: 'Libya',
    region: 'North Africa',
    flag: '🇱🇾',
    authority: 'Libyan Tax Authority',
    deadlines: [
      { tax: 'Payroll Income Tax & Jihad Tax', due: 'Monthly, after payroll' },
      { tax: 'Stamp Duty Settlement', due: 'Monthly' },
      { tax: 'Annual Corporate Income Tax', due: 'Per Tax Authority calendar' },
    ],
  },
  {
    id: 'sd',
    country: 'Sudan',
    region: 'North Africa',
    flag: '🇸🇩',
    authority: 'Taxation Chamber of Sudan',
    deadlines: [
      { tax: 'Payroll Personal Income Tax', due: 'Monthly, after payroll' },
      { tax: 'Monthly VAT (17%) Return', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Annual Business Profit Tax', due: '31st March annually' },
    ],
  },

  /* ---------------------------- Central Africa ----------------------------- */
  {
    id: 'cm',
    country: 'Cameroon',
    region: 'Central Africa',
    flag: '🇨🇲',
    authority: 'DGI • OHADA Tax Portal',
    deadlines: [
      { tax: 'Monthly VAT (19.25%) & IRPP Payroll', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Corporate Tax Monthly Advance (Acompte)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Statistical & Tax Return (DSF)', due: '15th March annually' },
    ],
  },
  {
    id: 'ao',
    country: 'Angola',
    region: 'Central Africa',
    flag: '🇦🇴',
    authority: 'AGT • Portal do Contribuinte',
    deadlines: [
      { tax: 'Payroll Withholding (IRT)', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Monthly IVA (14%) Return', due: 'Last working day of following month', dayOfMonth: 28 },
      { tax: 'Industrial Tax Return (Modelo 1)', due: '31st May annually' },
    ],
  },
  {
    id: 'cd',
    country: 'DR Congo',
    region: 'Central Africa',
    flag: '🇨🇩',
    authority: 'DGI RDC',
    deadlines: [
      { tax: 'Monthly TVA (16%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (IPR/IERE)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Profit Tax (IBP) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'cg',
    country: 'Republic of the Congo',
    region: 'Central Africa',
    flag: '🇨🇬',
    authority: 'DGID Congo • e-Tax',
    deadlines: [
      { tax: 'Payroll Tax (ITS) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly TVA (18%) Return', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Annual Statistical & Tax Return (DSF)', due: 'Per DGID annual calendar' },
    ],
  },
  {
    id: 'ga',
    country: 'Gabon',
    region: 'Central Africa',
    flag: '🇬🇦',
    authority: 'DGI Gabon • e-Tax',
    deadlines: [
      { tax: 'Payroll Tax (IRPP/TCS) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly TVA (18%) Return', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'td',
    country: 'Chad',
    region: 'Central Africa',
    flag: '🇹🇩',
    authority: 'DGI Tchad',
    deadlines: [
      { tax: 'Monthly TVA (18%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (IRPP) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '30th April annually' },
    ],
  },
  {
    id: 'cf',
    country: 'Central African Republic',
    region: 'Central Africa',
    flag: '🇨🇫',
    authority: 'DGID Centrafrique',
    deadlines: [
      { tax: 'Monthly TVA (19%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Tax (IRPP) Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS) Return', due: 'Per DGID annual calendar' },
    ],
  },
  {
    id: 'gq',
    country: 'Equatorial Guinea',
    region: 'Central Africa',
    flag: '🇬🇶',
    authority: 'Ministry of Finance • Tax Directorate',
    deadlines: [
      { tax: 'Monthly IVA (15%) Return', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Withholding (IRPF)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax Return', due: '30th April annually' },
    ],
  },
  {
    id: 'st',
    country: 'São Tomé and Príncipe',
    region: 'Central Africa',
    flag: '🇸🇹',
    authority: 'Direção dos Impostos',
    deadlines: [
      { tax: 'Payroll Withholding (IRS)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Monthly IVA (15%) Return', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Annual Corporate Tax Return', due: 'Per Direção dos Impostos calendar' },
    ],
  },

  /* -------------------------------- Global --------------------------------- */
  {
    id: 'us',
    country: 'United States',
    region: 'Global',
    flag: '🇺🇸',
    authority: 'IRS & State Revenue Departments',
    deadlines: [
      { tax: 'Federal Payroll Tax Deposits (monthly schedule)', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Form 941 Quarterly Payroll Return', due: 'Last day of month after each quarter' },
      { tax: 'Form 1120 Corporate Income Tax', due: '15th day of 4th month after year-end' },
    ],
  },
  {
    id: 'ca',
    country: 'Canada',
    region: 'Global',
    flag: '🇨🇦',
    authority: 'Canada Revenue Agency (CRA)',
    deadlines: [
      { tax: 'Payroll Source Deductions Remittance', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'GST/HST Return (monthly filers)', due: '1 month after reporting period' },
      { tax: 'T2 Corporation Income Tax Return', due: '6 months after year-end' },
    ],
  },
  {
    id: 'gb',
    country: 'United Kingdom',
    region: 'Global',
    flag: '🇬🇧',
    authority: 'HMRC • Making Tax Digital',
    deadlines: [
      { tax: 'PAYE & National Insurance (electronic)', due: '22nd of every month', dayOfMonth: 22 },
      { tax: 'VAT (20%) Return & Payment', due: '1 month + 7 days after quarter-end' },
      { tax: 'Corporation Tax Payment', due: '9 months + 1 day after year-end' },
    ],
  },
  {
    id: 'ie',
    country: 'Ireland',
    region: 'Global',
    flag: '🇮🇪',
    authority: 'Revenue • ROS',
    deadlines: [
      { tax: 'PAYE / PRSI / USC Return (ROS)', due: '23rd of following month', dayOfMonth: 23 },
      { tax: 'VAT (23%) Return (bi-monthly)', due: '23rd after each 2-month period' },
      { tax: 'Corporation Tax Return (CT1)', due: '23rd of 9th month after year-end' },
    ],
  },
  {
    id: 'de',
    country: 'Germany',
    region: 'Global',
    flag: '🇩🇪',
    authority: 'Finanzamt • ELSTER',
    deadlines: [
      { tax: 'Wage Tax (Lohnsteuer) Return', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'VAT (19%) Advance Return', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Annual Corporate & Trade Tax Returns', due: '31st July of following year' },
    ],
  },
  {
    id: 'fr',
    country: 'France',
    region: 'Global',
    flag: '🇫🇷',
    authority: 'DGFiP • impots.gouv.fr',
    deadlines: [
      { tax: 'Payroll DSN Filing (50+ staff)', due: '5th of every month', dayOfMonth: 5 },
      { tax: 'Monthly TVA (20%) Return (CA3)', due: 'Between 15th and 24th of every month', dayOfMonth: 19 },
      { tax: 'Annual Corporate Tax (IS) Return', due: '2nd working day after 1st May' },
    ],
  },
  {
    id: 'nl',
    country: 'Netherlands',
    region: 'Global',
    flag: '🇳🇱',
    authority: 'Belastingdienst',
    deadlines: [
      { tax: 'Payroll Tax (Loonheffingen) Return', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'VAT (21%) Return (quarterly)', due: 'End of month after quarter-end' },
      { tax: 'Corporate Income Tax Return', due: '5 months after year-end' },
    ],
  },
  {
    id: 'ae',
    country: 'United Arab Emirates',
    region: 'Global',
    flag: '🇦🇪',
    authority: 'Federal Tax Authority • EmaraTax',
    deadlines: [
      { tax: 'VAT (5%) Return & Payment', due: '28th day after tax period ends', dayOfMonth: 28 },
      { tax: 'Excise Tax Return', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Corporate Tax (9%) Return', due: '9 months after financial year-end' },
    ],
  },
  {
    id: 'sa',
    country: 'Saudi Arabia',
    region: 'Global',
    flag: '🇸🇦',
    authority: 'ZATCA • Fatoora',
    deadlines: [
      { tax: 'Withholding Tax Return', due: '10th of following month', dayOfMonth: 10 },
      { tax: 'VAT (15%) Return', due: 'Last day of following month', dayOfMonth: 28 },
      { tax: 'Annual Zakat / Income Tax Return', due: '120 days after year-end' },
    ],
  },
  {
    id: 'in',
    country: 'India',
    region: 'Global',
    flag: '🇮🇳',
    authority: 'CBDT & GST Network (GSTN)',
    deadlines: [
      { tax: 'TDS Deposit', due: '7th of following month', dayOfMonth: 7 },
      { tax: 'GSTR-3B Monthly GST Return', due: '20th of following month', dayOfMonth: 20 },
      { tax: 'Corporate Income Tax Return (ITR-6)', due: '31st October annually' },
    ],
  },
  {
    id: 'cn',
    country: 'China',
    region: 'Global',
    flag: '🇨🇳',
    authority: 'State Taxation Administration (STA)',
    deadlines: [
      { tax: 'Monthly VAT & IIT Withholding Filing', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Quarterly CIT Prepayment', due: '15 days after quarter-end' },
      { tax: 'Annual CIT Reconciliation', due: '31st May annually' },
    ],
  },
  {
    id: 'au',
    country: 'Australia',
    region: 'Global',
    flag: '🇦🇺',
    authority: 'Australian Taxation Office (ATO)',
    deadlines: [
      { tax: 'Monthly BAS (GST 10% & PAYG Withholding)', due: '21st of following month', dayOfMonth: 21 },
      { tax: 'Quarterly BAS', due: '28th of month after quarter-end' },
      { tax: 'Company Tax Return', due: 'Per ATO lodgment program' },
    ],
  },
];

export const AFRICAN_TAX_ENTRIES = TAX_CALENDAR_ENTRIES.filter((e) => e.region !== 'Global');
export const GLOBAL_TAX_ENTRIES = TAX_CALENDAR_ENTRIES.filter((e) => e.region === 'Global');

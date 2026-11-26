import { Job, JobAlertSubscription } from '../types/career';
import { WORLD_CURRENCIES } from '../data/worldCurrencies';

const COMPANY_LEGAL_SUFFIXES = new Set([
  'inc',
  'ltd',
  'limited',
  'llc',
  'corp',
  'corporation',
  'plc',
  'co',
  'company',
  'technologies',
  'technology',
  'tech',
  'group',
  'africa',
  'global',
]);

const ROLE_STOP_WORDS = new Set([
  'and',
  'or',
  'the',
  'for',
  'of',
  'in',
  'at',
  'with',
  'to',
  'a',
  'an',
  'on',
]);

const SENIORITY_WORDS = new Set([
  'junior',
  'jr',
  'mid',
  'senior',
  'sr',
  'lead',
  'principal',
  'staff',
  'head',
  'vp',
  'director',
  'associate',
  'intern',
]);

export function normalizeCompanyName(name?: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[.,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCoreCompanyTokens(name?: string): string {
  const norm = normalizeCompanyName(name);
  if (!norm) return '';
  const tokens = norm.split(' ').filter((t) => t && !COMPANY_LEGAL_SUFFIXES.has(t));
  return tokens.length > 0 ? tokens.join(' ') : norm;
}

export function isSameCompany(alertCompany?: string, jobCompany?: string): boolean {
  const aNorm = normalizeCompanyName(alertCompany);
  const jNorm = normalizeCompanyName(jobCompany);
  if (!aNorm || !jNorm) return false;
  if (aNorm === jNorm) return true;
  const aCore = getCoreCompanyTokens(alertCompany);
  const jCore = getCoreCompanyTokens(jobCompany);
  return Boolean(aCore && jCore && aCore === jCore);
}

function extractRoleTokens(title?: string): string[] {
  if (!title) return [];
  return title
    .toLowerCase()
    .replace(/[^a-z0-9+#\s/-]/g, ' ')
    .split(/[\s/-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !ROLE_STOP_WORDS.has(t));
}

export function isMatchingRole(
  alertRoleTitle?: string,
  jobTitle?: string,
  alertDepartment?: string,
  jobDepartment?: string
): boolean {
  const aTitle = (alertRoleTitle || '').toLowerCase().trim();
  const jTitle = (jobTitle || '').toLowerCase().trim();
  if (!aTitle || !jTitle) return false;

  if (aTitle === jTitle || jTitle.includes(aTitle) || aTitle.includes(jTitle)) {
    return true;
  }

  const aTokens = extractRoleTokens(aTitle);
  const jTokens = extractRoleTokens(jTitle);
  if (aTokens.length === 0 || jTokens.length === 0) return false;

  const aCore = aTokens.filter((t) => !SENIORITY_WORDS.has(t));
  const jCore = jTokens.filter((t) => !SENIORITY_WORDS.has(t));

  const targetA = aCore.length > 0 ? aCore : aTokens;
  const targetJ = jCore.length > 0 ? jCore : jTokens;

  const overlapCount = targetA.filter((t) =>
    targetJ.some((jt) => jt === t || (t.length >= 4 && jt.length >= 4 && (jt.includes(t) || t.includes(jt))))
  ).length;

  const minLen = Math.min(targetA.length, targetJ.length);
  if (minLen === 1) {
    return overlapCount >= 1;
  }

  if (overlapCount / minLen >= 0.5) {
    return true;
  }

  // Fallback: same department + at least 1 core role keyword overlap
  if (
    alertDepartment &&
    jobDepartment &&
    alertDepartment.toLowerCase().trim() === jobDepartment.toLowerCase().trim() &&
    overlapCount >= 1
  ) {
    return true;
  }

  return false;
}

export function toMonthlyUSD(
  amount: number,
  currencyCode?: string,
  period: 'month' | 'year' = 'month'
): number {
  const code = (currencyCode || 'USD').toUpperCase();
  const rate = WORLD_CURRENCIES[code]?.ratePerUSD || 1;
  const usd = amount / rate;
  return period === 'year' ? usd / 12 : usd;
}

export function isMatchingSalaryRange(alert: JobAlertSubscription, job: Job): boolean {
  if (
    typeof alert.minSalary !== 'number' ||
    typeof alert.maxSalary !== 'number' ||
    alert.maxSalary <= 0
  ) {
    return false;
  }

  if (!job.salary || !job.salary.isPublic || job.salary.max <= 0) {
    return false;
  }

  const alertCurrency = (alert.currency || 'USD').toUpperCase();
  const jobCurrency = (job.salary.currency || 'USD').toUpperCase();
  const alertPeriod = alert.salaryPeriod || 'month';
  const jobPeriod = job.salary.period || 'month';

  // Exact same currency & period check first (avoids rounding drift)
  if (alertCurrency === jobCurrency && alertPeriod === jobPeriod) {
    return job.salary.max >= alert.minSalary && job.salary.min <= alert.maxSalary;
  }

  const alertMinMonthlyUsd = toMonthlyUSD(alert.minSalary, alertCurrency, alertPeriod);
  const alertMaxMonthlyUsd = toMonthlyUSD(alert.maxSalary, alertCurrency, alertPeriod);
  const jobMinMonthlyUsd = toMonthlyUSD(job.salary.min, jobCurrency, jobPeriod);
  const jobMaxMonthlyUsd = toMonthlyUSD(job.salary.max, jobCurrency, jobPeriod);

  // Allow 5% currency conversion tolerance on range boundaries
  return (
    jobMaxMonthlyUsd >= alertMinMonthlyUsd * 0.95 &&
    jobMinMonthlyUsd <= alertMaxMonthlyUsd * 1.05
  );
}

export function findExistingSalaryAlert(
  alerts: JobAlertSubscription[],
  job: Job
): JobAlertSubscription | undefined {
  const jobCompany = job.company?.name || 'MsmeBooks Technologies';
  return alerts.find((alert) => {
    if (alert.alertType !== 'salary') return false;
    if (alert.sourceJobId && alert.sourceJobId === job.id) return true;
    return (
      isSameCompany(alert.companyName, jobCompany) &&
      (alert.roleTitle || '').toLowerCase().trim() === job.title.toLowerCase().trim() &&
      alert.minSalary === job.salary.min &&
      alert.maxSalary === job.salary.max &&
      (alert.currency || 'USD').toUpperCase() === (job.salary.currency || 'USD').toUpperCase()
    );
  });
}

export function findMatchingSalaryAlertsForNewJob(
  alerts: JobAlertSubscription[],
  newJob: Job
): JobAlertSubscription[] {
  const newJobCompany = newJob.company?.name || 'MsmeBooks Technologies';
  return alerts.filter((alert) => {
    if (alert.alertType !== 'salary') return false;
    if (alert.sourceJobId && alert.sourceJobId === newJob.id) return false;
    if (!isSameCompany(alert.companyName, newJobCompany)) return false;
    if (!isMatchingRole(alert.roleTitle, newJob.title, alert.department, newJob.department)) {
      return false;
    }
    return isMatchingSalaryRange(alert, newJob);
  });
}

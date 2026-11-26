export const FISCAL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export type FiscalQuarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export type FiscalMilestoneCategory =
  | 'Tax Filing'
  | 'Financial Report'
  | 'Year-End Close'
  | 'Statutory Remittance';

export type FiscalMilestoneStatus = 'completed' | 'due-soon' | 'upcoming' | 'overdue';

export interface FiscalMilestone {
  id: string;
  title: string;
  description: string;
  category: FiscalMilestoneCategory;
  quarter: FiscalQuarter;
  dueDate: Date;
  dueDateLabel: string;
  monthIndex: number;
  daysDelta: number;
  status: FiscalMilestoneStatus;
  completed: boolean;
}

export interface FiscalMonthCell {
  monthIndex: number;
  shortName: string;
  year: number;
  quarter: FiscalQuarter;
  isCurrentMonth: boolean;
  isFiscalStartMonth: boolean;
  isFiscalEndMonth: boolean;
  deadlineCount: number;
  hasUrgentDeadline: boolean;
}

export interface FiscalYearSummary {
  anchorStart: { day: number; month: number; year: number };
  cycleStartDate: Date;
  cycleEndDate: Date;
  cycleStartLabel: string;
  cycleEndLabel: string;
  daysTotal: number;
  daysElapsed: number;
  daysRemaining: number;
  progressPercent: number;
  currentQuarter: FiscalQuarter;
  monthsGrid: FiscalMonthCell[];
  milestones: FiscalMilestone[];
}

export function getDaysInMonth(monthIndex: number, year: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function parseFiscalStartDate(raw?: string): {
  day: number;
  month: number;
  year: number;
} {
  const defaultYear = 2026;
  const trimmed = (raw || '').trim();

  // Handle "01 January 2026"
  const dmyMatch = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const mIdx = FISCAL_MONTHS.findIndex(
      (m) => m.toLowerCase() === dmyMatch[2].toLowerCase()
    );
    if (mIdx >= 0) {
      const y = Number(dmyMatch[3]);
      const d = Math.min(Number(dmyMatch[1]), getDaysInMonth(mIdx, y));
      return { day: Math.max(1, d), month: mIdx, year: y };
    }
  }

  // Handle "January 1" or "January 1, 2026"
  const mdyMatch = /^([A-Za-z]+)\s+(\d{1,2})(?:,\s*(\d{4}))?$/.exec(trimmed);
  if (mdyMatch) {
    const mIdx = FISCAL_MONTHS.findIndex(
      (m) => m.toLowerCase() === mdyMatch[1].toLowerCase()
    );
    if (mIdx >= 0) {
      const y = mdyMatch[3] ? Number(mdyMatch[3]) : defaultYear;
      const d = Math.min(Number(mdyMatch[2]), getDaysInMonth(mIdx, y));
      return { day: Math.max(1, d), month: mIdx, year: y };
    }
  }

  // Handle ISO "YYYY-MM-DD"
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mIdx = Math.max(0, Math.min(11, Number(isoMatch[2]) - 1));
    const d = Math.min(Number(isoMatch[3]), getDaysInMonth(mIdx, y));
    return { day: Math.max(1, d), month: mIdx, year: y };
  }

  return { day: 1, month: 0, year: defaultYear };
}

export function formatFiscalDateLong(day: number, month: number, year: number): string {
  return `${String(day).padStart(2, '0')} ${FISCAL_MONTHS[month]} ${year}`;
}

export function formatShortDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mon = FISCAL_MONTHS[date.getMonth()].slice(0, 3);
  return `${dd} ${mon} ${date.getFullYear()}`;
}

function addMonthsClamped(base: Date, monthsToAdd: number): Date {
  const targetYear = base.getFullYear() + Math.floor((base.getMonth() + monthsToAdd) / 12);
  const targetMonth = (((base.getMonth() + monthsToAdd) % 12) + 12) % 12;
  const maxDay = getDaysInMonth(targetMonth, targetYear);
  return new Date(targetYear, targetMonth, Math.min(base.getDate(), maxDay));
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function diffDays(target: Date, ref: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((startOfDay(target).getTime() - startOfDay(ref).getTime()) / msPerDay);
}

function getQuarterForOffset(offsetMonths: number): FiscalQuarter {
  if (offsetMonths < 3) return 'Q1';
  if (offsetMonths < 6) return 'Q2';
  if (offsetMonths < 9) return 'Q3';
  return 'Q4';
}

function getTaxAuthorityLabel(country: string): string {
  const c = (country || '').toLowerCase();
  if (c.includes('nigeria')) return 'FIRS / State IRS';
  if (c.includes('kenya')) return 'KRA iTax';
  if (c.includes('ghana')) return 'GRA';
  if (c.includes('south africa')) return 'SARS eFiling';
  if (c.includes('rwanda')) return 'RRA';
  if (c.includes('uganda')) return 'URA';
  if (c.includes('united kingdom')) return 'HMRC';
  if (c.includes('united states')) return 'IRS';
  return 'Revenue Authority';
}

export function buildFiscalYearSummary(
  financialYearStart: string | undefined,
  country: string,
  completedIds: Record<string, boolean>,
  referenceNow: Date = new Date()
): FiscalYearSummary {
  const today = startOfDay(referenceNow);
  const anchorStart = parseFiscalStartDate(financialYearStart);

  // Determine the fiscal cycle containing `today` (or keep selected future/past cycle if within 1 year)
  let cycleStartDate = new Date(
    anchorStart.year,
    anchorStart.month,
    Math.min(anchorStart.day, getDaysInMonth(anchorStart.month, anchorStart.year))
  );

  // If today is after the cycle end of the anchor year, roll forward to the active fiscal year
  let cycleEndDate = new Date(
    cycleStartDate.getFullYear() + 1,
    cycleStartDate.getMonth(),
    cycleStartDate.getDate() - 1
  );

  if (today > cycleEndDate) {
    const candidateStartThisYear = new Date(
      today.getFullYear(),
      anchorStart.month,
      Math.min(anchorStart.day, getDaysInMonth(anchorStart.month, today.getFullYear()))
    );
    cycleStartDate =
      today >= candidateStartThisYear
        ? candidateStartThisYear
        : new Date(
            today.getFullYear() - 1,
            anchorStart.month,
            Math.min(anchorStart.day, getDaysInMonth(anchorStart.month, today.getFullYear() - 1))
          );
    cycleEndDate = new Date(
      cycleStartDate.getFullYear() + 1,
      cycleStartDate.getMonth(),
      cycleStartDate.getDate() - 1
    );
  }

  const daysTotal = Math.max(1, diffDays(cycleEndDate, cycleStartDate) + 1);
  const rawElapsed = diffDays(today, cycleStartDate) + 1;
  const daysElapsed = Math.max(0, Math.min(daysTotal, rawElapsed));
  const daysRemaining = Math.max(0, diffDays(cycleEndDate, today));
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((daysElapsed / daysTotal) * 100))
  );

  const monthsSinceStart =
    (today.getFullYear() - cycleStartDate.getFullYear()) * 12 +
    (today.getMonth() - cycleStartDate.getMonth());
  const clampedOffset = Math.max(0, Math.min(11, monthsSinceStart));
  const currentQuarter = getQuarterForOffset(clampedOffset);
  const taxAuthority = getTaxAuthorityLabel(country);

  // Build quarter end dates & key statutory milestones derived from cycleStartDate
  const q1End = new Date(
    addMonthsClamped(cycleStartDate, 3).getFullYear(),
    addMonthsClamped(cycleStartDate, 3).getMonth(),
    addMonthsClamped(cycleStartDate, 3).getDate() - 1
  );
  const q2End = new Date(
    addMonthsClamped(cycleStartDate, 6).getFullYear(),
    addMonthsClamped(cycleStartDate, 6).getMonth(),
    addMonthsClamped(cycleStartDate, 6).getDate() - 1
  );
  const q3End = new Date(
    addMonthsClamped(cycleStartDate, 9).getFullYear(),
    addMonthsClamped(cycleStartDate, 9).getMonth(),
    addMonthsClamped(cycleStartDate, 9).getDate() - 1
  );

  const q1FilingDate = new Date(q1End.getFullYear(), q1End.getMonth(), q1End.getDate() + 21);
  const q2FilingDate = new Date(q2End.getFullYear(), q2End.getMonth(), q2End.getDate() + 21);
  const q3FilingDate = new Date(q3End.getFullYear(), q3End.getMonth(), q3End.getDate() + 21);

  // Monthly statutory VAT / PAYE filing (21st of next month from today, clamped into cycle or next month)
  const monthlyFilingCandidate = new Date(today.getFullYear(), today.getMonth(), 21);
  const nextMonthlyFilingDate =
    diffDays(monthlyFilingCandidate, today) >= -3
      ? monthlyFilingCandidate
      : new Date(today.getFullYear(), today.getMonth() + 1, 21);

  const monthlyOffset = Math.max(
    0,
    Math.min(
      11,
      (nextMonthlyFilingDate.getFullYear() - cycleStartDate.getFullYear()) * 12 +
        (nextMonthlyFilingDate.getMonth() - cycleStartDate.getMonth())
    )
  );

  const annualAuditDueDate = addMonthsClamped(cycleEndDate, 6);

  const rawMilestones: {
    id: string;
    title: string;
    description: string;
    category: FiscalMilestoneCategory;
    quarter: FiscalQuarter;
    dueDate: Date;
    defaultCompleted?: boolean;
  }[] = [
    {
      id: 'fy_opening',
      title: 'Fiscal Year Opening Balances & Ledger Cutoff',
      description: `Opening trial balance locked from ${formatShortDate(cycleStartDate)}.`,
      category: 'Financial Report',
      quarter: 'Q1',
      dueDate: cycleStartDate,
      defaultCompleted: diffDays(cycleStartDate, today) < -14,
    },
    {
      id: 'q1_vat_report',
      title: `Q1 Management Accounts & ${taxAuthority} VAT Return`,
      description: 'Submit Q1 input/output VAT schedules and quarterly P&L summary.',
      category: 'Tax Filing',
      quarter: 'Q1',
      dueDate: q1FilingDate,
      defaultCompleted: diffDays(q1FilingDate, today) < -14,
    },
    {
      id: 'q2_midyear_tax',
      title: `Q2 Mid-Year Financial Close & Provisional CIT`,
      description: 'Half-year bank reconciliation and interim corporate tax installment.',
      category: 'Tax Filing',
      quarter: 'Q2',
      dueDate: q2FilingDate,
      defaultCompleted: diffDays(q2FilingDate, today) < -14,
    },
    {
      id: 'q3_wht_review',
      title: `Q3 Performance Audit & WHT Remittance`,
      description: `Reconcile vendor withholding tax credits with ${taxAuthority}.`,
      category: 'Statutory Remittance',
      quarter: 'Q3',
      dueDate: q3FilingDate,
      defaultCompleted: diffDays(q3FilingDate, today) < -14,
    },
    {
      id: 'monthly_vat_paye',
      title: `Monthly VAT & PAYE Payroll Remittance`,
      description: `Statutory monthly return due to ${taxAuthority} by the 21st.`,
      category: 'Statutory Remittance',
      quarter: getQuarterForOffset(monthlyOffset),
      dueDate: nextMonthlyFilingDate,
    },
    {
      id: 'fy_year_end_close',
      title: 'Annual Stock-Take & Year-End Ledger Freeze',
      description: 'Physical inventory valuation, depreciation run, and branch closing entries.',
      category: 'Year-End Close',
      quarter: 'Q4',
      dueDate: cycleEndDate,
    },
    {
      id: 'annual_cit_audit',
      title: `Audited Financial Statements & Annual CIT Filing`,
      description: `Statutory 6-month post-year-end filing window with ${taxAuthority}.`,
      category: 'Tax Filing',
      quarter: 'Q4',
      dueDate: annualAuditDueDate,
    },
  ];

  const milestones: FiscalMilestone[] = rawMilestones
    .map((m) => {
      const daysDelta = diffDays(m.dueDate, today);
      const completed =
        m.id in completedIds ? Boolean(completedIds[m.id]) : Boolean(m.defaultCompleted);

      let status: FiscalMilestoneStatus = 'upcoming';
      if (completed) {
        status = 'completed';
      } else if (daysDelta < 0) {
        status = 'overdue';
      } else if (daysDelta <= 30) {
        status = 'due-soon';
      }

      return {
        id: m.id,
        title: m.title,
        description: m.description,
        category: m.category,
        quarter: m.quarter,
        dueDate: m.dueDate,
        dueDateLabel: formatShortDate(m.dueDate),
        monthIndex: m.dueDate.getMonth(),
        daysDelta,
        status,
        completed,
      };
    })
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  // Build 12-month ribbon starting from cycleStartDate.getMonth()
  const monthsGrid: FiscalMonthCell[] = Array.from({ length: 12 }, (_, idx) => {
    const cellDate = new Date(cycleStartDate.getFullYear(), cycleStartDate.getMonth() + idx, 1);
    const cellMonth = cellDate.getMonth();
    const cellYear = cellDate.getFullYear();

    const matchingDeadlines = milestones.filter(
      (ms) =>
        ms.dueDate.getMonth() === cellMonth &&
        ms.dueDate.getFullYear() === cellYear &&
        !ms.completed
    );

    return {
      monthIndex: cellMonth,
      shortName: FISCAL_MONTHS[cellMonth].slice(0, 3),
      year: cellYear,
      quarter: getQuarterForOffset(idx),
      isCurrentMonth:
        today.getMonth() === cellMonth && today.getFullYear() === cellYear,
      isFiscalStartMonth: idx === 0,
      isFiscalEndMonth: idx === 11,
      deadlineCount: matchingDeadlines.length,
      hasUrgentDeadline: matchingDeadlines.some(
        (ms) => ms.status === 'due-soon' || ms.status === 'overdue'
      ),
    };
  });

  return {
    anchorStart,
    cycleStartDate,
    cycleEndDate,
    cycleStartLabel: formatShortDate(cycleStartDate),
    cycleEndLabel: formatShortDate(cycleEndDate),
    daysTotal,
    daysElapsed,
    daysRemaining,
    progressPercent,
    currentQuarter,
    monthsGrid,
    milestones,
  };
}

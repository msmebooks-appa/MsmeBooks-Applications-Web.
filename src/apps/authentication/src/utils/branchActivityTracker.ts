import { Branch, Company } from '../types';

export interface BranchActivityRecord {
  branchId: string;
  visitCount: number;
  actionCount: number;
  lastAccessedAt: string;
  recentActionLabel: string;
}

export interface AnalyzedBranchUsage {
  branch: Branch;
  visitCount: number;
  actionCount: number;
  lastAccessedAt: string;
  recentActionLabel: string;
  score: number;
  sharePercent: number;
  isTopFrequent: boolean;
  isCurrent: boolean;
}

export interface SmartBranchAnalysis {
  mostFrequent: AnalyzedBranchUsage | null;
  alternatives: AnalyzedBranchUsage[];
  allRanked: AnalyzedBranchUsage[];
  totalVisits: number;
  totalActions: number;
  shouldSuggestSwitch: boolean;
}

const STORAGE_KEY = 'msmebooks_branch_activity_v1';

type ActivityStore = Record<string, Record<string, BranchActivityRecord>>;

function getSeedActivityForCompany(company: Company): Record<string, BranchActivityRecord> {
  const now = Date.now();
  const seeded: Record<string, BranchActivityRecord> = {};

  company.branches.forEach((b, index) => {
    // Seed realistic multi-branch usage so power-user frequency analysis is immediately actionable.
    // For multi-branch companies, index 1 (second branch, e.g., Ikeja Commercial Branch)
    // has the highest recent operational frequency when starting on HQ (index 0).
    if (company.branches.length > 1 && index === 1) {
      seeded[b.id] = {
        branchId: b.id,
        visitCount: 18,
        actionCount: 46,
        lastAccessedAt: new Date(now - 1000 * 60 * 35).toISOString(),
        recentActionLabel: 'POS & Stock Intake',
      };
    } else if (index === 0) {
      seeded[b.id] = {
        branchId: b.id,
        visitCount: 9,
        actionCount: 21,
        lastAccessedAt: new Date(now - 1000 * 60 * 140).toISOString(),
        recentActionLabel: 'Financial Overview',
      };
    } else {
      seeded[b.id] = {
        branchId: b.id,
        visitCount: Math.max(3, 8 - index * 2),
        actionCount: Math.max(8, 19 - index * 4),
        lastAccessedAt: new Date(now - 1000 * 60 * 60 * (index + 3)).toISOString(),
        recentActionLabel: 'Daily Reconciliation',
      };
    }
  });

  return seeded;
}

function readStore(): ActivityStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: ActivityStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function ensureCompanyActivity(company: Company): Record<string, BranchActivityRecord> {
  const store = readStore();
  if (!store[company.id]) {
    store[company.id] = getSeedActivityForCompany(company);
    writeStore(store);
    return store[company.id];
  }

  let changed = false;
  const companyRecords = { ...store[company.id] };
  company.branches.forEach((b) => {
    if (!companyRecords[b.id]) {
      companyRecords[b.id] = {
        branchId: b.id,
        visitCount: 1,
        actionCount: 1,
        lastAccessedAt: new Date().toISOString(),
        recentActionLabel: 'Branch Initialized',
      };
      changed = true;
    }
  });

  if (changed) {
    store[company.id] = companyRecords;
    writeStore(store);
  }

  return companyRecords;
}

export function recordBranchVisit(
  companyId: string,
  branchId: string,
  actionLabel = 'Workspace Switch'
): void {
  if (!companyId || !branchId || branchId === 'all_branches') return;
  const store = readStore();
  const companyRecords = store[companyId] ? { ...store[companyId] } : {};
  const existing = companyRecords[branchId];

  companyRecords[branchId] = {
    branchId,
    visitCount: (existing?.visitCount ?? 0) + 1,
    actionCount: (existing?.actionCount ?? 0) + 1,
    lastAccessedAt: new Date().toISOString(),
    recentActionLabel: actionLabel,
  };

  store[companyId] = companyRecords;
  writeStore(store);
}

export function recordBranchAction(
  companyId: string,
  branchId: string,
  actionLabel: string
): void {
  if (!companyId || !branchId || branchId === 'all_branches') return;
  const store = readStore();
  const companyRecords = store[companyId] ? { ...store[companyId] } : {};
  const existing = companyRecords[branchId];

  companyRecords[branchId] = {
    branchId,
    visitCount: existing?.visitCount ?? 1,
    actionCount: (existing?.actionCount ?? 0) + 1,
    lastAccessedAt: new Date().toISOString(),
    recentActionLabel: actionLabel,
  };

  store[companyId] = companyRecords;
  writeStore(store);
}

export function formatRelativeAccessTime(isoTimestamp: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoTimestamp).getTime());
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function analyzeBranchActivity(
  company: Company,
  currentBranchId: string
): SmartBranchAnalysis {
  if (!company.branches || company.branches.length === 0) {
    return {
      mostFrequent: null,
      alternatives: [],
      allRanked: [],
      totalVisits: 0,
      totalActions: 0,
      shouldSuggestSwitch: false,
    };
  }

  const records = ensureCompanyActivity(company);
  const now = Date.now();

  const rawScored = company.branches.map((branch) => {
    const rec = records[branch.id] ?? {
      branchId: branch.id,
      visitCount: 1,
      actionCount: 1,
      lastAccessedAt: new Date().toISOString(),
      recentActionLabel: 'Workspace Entry',
    };

    const ageHours = Math.max(0.1, (now - new Date(rec.lastAccessedAt).getTime()) / (1000 * 60 * 60));
    const recencyWeight = Math.max(0, 12 - Math.min(12, ageHours * 0.5));
    const score = rec.visitCount * 3 + rec.actionCount * 1.2 + recencyWeight;

    return {
      branch,
      visitCount: rec.visitCount,
      actionCount: rec.actionCount,
      lastAccessedAt: rec.lastAccessedAt,
      recentActionLabel: rec.recentActionLabel,
      score,
      isCurrent: branch.id === currentBranchId,
    };
  });

  const totalScore = rawScored.reduce((sum, item) => sum + item.score, 0) || 1;
  const totalVisits = rawScored.reduce((sum, item) => sum + item.visitCount, 0);
  const totalActions = rawScored.reduce((sum, item) => sum + item.actionCount, 0);

  const sorted = [...rawScored].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.visitCount - a.visitCount;
  });

  const allRanked: AnalyzedBranchUsage[] = sorted.map((item, idx) => ({
    ...item,
    sharePercent: Math.max(1, Math.round((item.score / totalScore) * 100)),
    isTopFrequent: idx === 0,
  }));

  const mostFrequent = allRanked[0] ?? null;
  const alternatives = allRanked.filter((item) => item.branch.id !== currentBranchId);
  const shouldSuggestSwitch = Boolean(
    mostFrequent &&
      currentBranchId !== 'all_branches' &&
      mostFrequent.branch.id !== currentBranchId &&
      company.branches.length > 1
  );

  return {
    mostFrequent,
    alternatives,
    allRanked,
    totalVisits,
    totalActions,
    shouldSuggestSwitch,
  };
}

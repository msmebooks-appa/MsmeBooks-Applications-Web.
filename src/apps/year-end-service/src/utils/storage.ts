export const PREFERENCE_STORAGE_KEYS = {
  theme: 'msmebooks_theme',
  language: 'msmebooks_preferred_language',
  currency: 'msmebooks_selected_currency',
  healthHabits: 'msmebooks_financial_health_habits',
  complianceStatus: 'msmebooks_regulatory_compliance_status',
  complianceAlerting: 'msmebooks_compliance_alerting_enabled',
  complianceAlertScope: 'msmebooks_compliance_alert_scope',
  complianceDismissedAlerts: 'msmebooks_compliance_dismissed_alerts',
  complianceIndustry: 'msmebooks_compliance_industry',
  complianceActivityLog: 'msmebooks_compliance_activity_log',
  complianceActiveActorId: 'msmebooks_compliance_active_actor',
  complianceTeamPermissions: 'msmebooks_compliance_team_permissions',
  taxAuditLedger: 'msmebooks_tax_audit_ledger',
  generatedInvoices: 'msmebooks_generated_invoices',
  invoiceIssuerProfile: 'msmebooks_invoice_issuer_profile',
} as const;

export type PreferenceStorageKey =
  (typeof PREFERENCE_STORAGE_KEYS)[keyof typeof PREFERENCE_STORAGE_KEYS];

/**
 * Safely reads a string value from window.localStorage.
 * Returns null if storage is unavailable or throws (e.g. restricted iframe / private mode).
 */
export function readStorage(key: string): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Safely persists a string value to window.localStorage.
 * Returns true if the write succeeded, false otherwise.
 */
export function writeStorage(key: string, value: string): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

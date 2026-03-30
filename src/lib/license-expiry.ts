/**
 * License expiry date utilities — shared by provider list page and detail view.
 *
 * Only full-time providers are required to hold licenses, so all consumer
 * code should gate on `providerStatus === 'full_time'` before calling these.
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Days threshold for "critical" (≤ 30 days). */
export const LICENSE_EXPIRY_CRITICAL_DAYS = 30;

/** Days threshold for "warning" (≤ 90 days). */
export const LICENSE_EXPIRY_WARNING_DAYS = 90;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LicenseExpiryStatus = 'expired' | 'critical' | 'warning' | 'ok';

export interface LicenseExpiryInfo {
  licenseNumber: string;
  licenseType?: string;
  daysLeft: number;
  status: LicenseExpiryStatus;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Compute whole days until a license expiration date (negative = past expiry). */
export function daysUntilExpiry(dateStr: string): number {
  const expiry = new Date(dateStr.slice(0, 10) + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/** Classify a single day-count into an expiry status. */
export function classifyExpiryDays(days: number): LicenseExpiryStatus {
  if (days < 0) return 'expired';
  if (days <= LICENSE_EXPIRY_CRITICAL_DAYS) return 'critical';
  if (days <= LICENSE_EXPIRY_WARNING_DAYS) return 'warning';
  return 'ok';
}

/**
 * Evaluate expiry status for every license that is expired or expiring ≤ 90 days.
 * Returns sorted: expired first, then ascending by days remaining.
 */
export function getLicenseExpiryAlerts(
  licenses: { licenseNumber?: string; licenseType?: string; licenseExpiration?: string }[],
): LicenseExpiryInfo[] {
  const alerts: LicenseExpiryInfo[] = [];
  for (const lic of licenses) {
    if (!lic.licenseExpiration) continue;
    const days = daysUntilExpiry(lic.licenseExpiration);
    const status = classifyExpiryDays(days);
    if (status !== 'ok') {
      alerts.push({
        licenseNumber: lic.licenseNumber ?? 'Unknown',
        licenseType: lic.licenseType,
        daysLeft: days,
        status,
      });
    }
  }
  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}

/**
 * Get the worst (most severe) license expiry status across all licenses.
 * Returns `null` when no licenses are expiring within 90 days.
 */
export function getWorstLicenseStatus(
  licenses: { licenseNumber?: string; licenseType?: string; licenseExpiration?: string }[],
): 'expired' | 'critical' | 'warning' | null {
  if (licenses.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let worst: 'expired' | 'critical' | 'warning' | null = null;

  for (const lic of licenses) {
    if (!lic.licenseExpiration) continue;
    const days = daysUntilExpiry(lic.licenseExpiration);
    const status = classifyExpiryDays(days);
    if (status === 'expired') return 'expired';
    if (status === 'critical') worst = 'critical';
    else if (status === 'warning' && worst !== 'critical') worst = 'warning';
  }
  return worst;
}

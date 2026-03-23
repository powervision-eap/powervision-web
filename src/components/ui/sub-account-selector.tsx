'use client';

import { useRouter } from 'next/navigation';
import type { Account } from '@/lib/services';

export interface SubAccountSelectorProps {
  currentAccountId: string;
  parentAccount: Account | null;
  subAccounts: Account[];
  isSubAccount: boolean;
}

export function SubAccountSelector({
  currentAccountId,
  parentAccount,
  subAccounts,
  isSubAccount,
}: SubAccountSelectorProps) {
  const router = useRouter();

  // Don't render if there are no sub-accounts and this isn't a sub-account
  if (subAccounts.length === 0 && !isSubAccount) return null;

  // Don't render if this is a sub-account but parent data is unavailable (e.g. hierarchy fetch failed)
  if (isSubAccount && !parentAccount) return null;

  const mainAccountId = isSubAccount && parentAccount ? parentAccount.id : currentAccountId;

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="sub-account-selector" className="text-sm font-medium text-secondary-500">
        Viewing:
      </label>
      <select
        id="sub-account-selector"
        value={currentAccountId}
        onChange={(e) => router.push(`/dashboard/accounts/${e.target.value}`)}
        className="rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm font-medium text-secondary-900 transition-all hover:border-secondary-300 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-500/10"
      >
        {/* Main account option */}
        <option value={mainAccountId}>
          {isSubAccount ? parentAccount!.name : 'Main Account'} (Main)
        </option>
        {/* Sub-account options */}
        {subAccounts.length > 0 && (
          <optgroup label="Sub-Accounts">
            {subAccounts.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  );
}

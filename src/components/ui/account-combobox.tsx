'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { X, ChevronsUpDown, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { accountsService, type Account } from '@/lib/services/accounts';

/**
 * Combobox for selecting a parent account.
 * Always fetches top-level accounts only (topLevelOnly: true) because only
 * root accounts can be parent accounts — nesting is limited to one level.
 * Future use as a general account picker would need topLevelOnly made configurable.
 */
export interface AccountComboboxProps {
  /** Current selected account ID (controlled) */
  value: string | null;
  /** Called when the selection changes */
  onValueChange: (id: string | null) => void;
  /** Exclude this ID from results (e.g. prevent self-as-parent on edit page) */
  excludeId?: string;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export function AccountCombobox({
  value,
  onValueChange,
  excludeId,
  label,
  required,
  error,
  disabled,
}: AccountComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');
  const [debouncedInput, setDebouncedInput] = React.useState('');
  const [options, setOptions] = React.useState<Account[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedAccount, setSelectedAccount] = React.useState<Account | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  /** True only after the user has pressed ↑/↓; resets on popover open, options
   *  refresh, or search input change. Controls aria-activedescendant and the
   *  keyboard-focus highlight so screen readers don't announce "None" on open. */
  const [hasNavigated, setHasNavigated] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const comboboxId = React.useId();
  const listboxId = `${comboboxId}-listbox`;

  // Debounce search input 300ms
  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedInput(inputValue), 300);
    return () => clearTimeout(id);
  }, [inputValue]);

  // Fetch accounts when open or search changes
  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const fetchAccounts = async () => {
      setIsLoading(true);
      try {
        const res = await accountsService.list({
          search: debouncedInput || undefined,
          // Restrict to top-level accounts: only root accounts can be parents
          // (backend enforces max depth = 1; see AccountComboboxProps JSDoc).
          topLevelOnly: true,
          excludeId: excludeId || undefined,
          limit: 20,
          page: 1,
        });
        if (!cancelled) {
          // The API already applied Not(excludeId) server-side — trust the backend
          // and set options directly. A redundant client-side filter would hide
          // any pagination count mismatch and signal distrust of the API contract.
          setOptions(res.data.data);
          setActiveIndex(-1);
          // Reset nav state so aria-activedescendant stays undefined until
          // the user explicitly presses ↑/↓ after the results refresh.
          setHasNavigated(false);
        }
      } catch {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, [open, debouncedInput, excludeId]);

  // Resolve display name for pre-selected value on mount / value change
  React.useEffect(() => {
    if (!value) {
      setSelectedAccount(null);
      return;
    }
    // If the value is already in options, use it
    const inOptions = options.find((a) => a.id === value);
    if (inOptions) {
      setSelectedAccount(inOptions);
      return;
    }
    // Otherwise fetch by ID
    let cancelled = false;
    accountsService
      .getById(value)
      .then((res) => {
        if (!cancelled) setSelectedAccount(res.data.data);
      })
      .catch(() => {
        if (!cancelled) setSelectedAccount(null);
      });
    return () => {
      cancelled = true;
    };
    // Only re-run when value changes (options are a side-effect of open/search)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleSelect = (account: Account) => {
    setSelectedAccount(account);
    onValueChange(account.id);
    setOpen(false);
    setInputValue('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedAccount(null);
    onValueChange(null);
    setInputValue('');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setInputValue('');
      setActiveIndex(-1);
      setHasNavigated(false);
      // Focus the input on next tick after the popover renders
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHasNavigated(true);
      // -1 is the "None" sentinel row; clamp upper bound at last option index
      setActiveIndex((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHasNavigated(true);
      // Allow backing up to -1 (the "None" row) — WCAG 2.1 SC 2.1.1
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex === -1) {
        // "None (Main Account)" reached via keyboard — clear the selection
        setSelectedAccount(null);
        onValueChange(null);
        setOpen(false);
        setInputValue('');
      } else if (options[activeIndex]) {
        handleSelect(options[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  // Scroll active item into view.
  // The rendered list is: [None, ...options], so options[i] lives at children[i + 1].
  // Only scroll when the user has explicitly navigated with ↑/↓ (hasNavigated),
  // so we don't scroll on initial popover open or after options refresh.
  React.useEffect(() => {
    if (!listRef.current || !hasNavigated) return;
    if (activeIndex === -1) {
      // Scroll the "None" row (first child) into view when keyboard-focused
      const noneItem = listRef.current.children[0] as HTMLElement | undefined;
      noneItem?.scrollIntoView({ block: 'nearest' });
    } else if (activeIndex >= 0) {
      const item = listRef.current.children[activeIndex + 1] as HTMLElement | undefined;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, hasNavigated]);

  const triggerClasses = cn(
    'flex h-12 w-full items-center justify-between rounded-xl border-2 bg-white px-4 py-3.5 text-sm transition-all duration-200',
    'hover:border-secondary-300',
    error
      ? 'border-danger-400 bg-danger-50/50 focus-visible:border-danger-500 focus-visible:ring-4 focus-visible:ring-danger-500/10'
      : 'border-secondary-200 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-500/10',
    open && !error && 'border-primary-500 ring-4 ring-primary-500/10',
    disabled && 'cursor-not-allowed border-secondary-200 bg-secondary-50 text-secondary-500',
  );

  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={comboboxId} className="mb-2 block text-sm font-medium text-secondary-700">
          {label}
          {required && <span className="ml-1 text-danger-500">*</span>}
        </label>
      )}

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <PopoverPrimitive.Trigger asChild>
          <button
            id={comboboxId}
            type="button"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            disabled={disabled}
            className={triggerClasses}
          >
            {selectedAccount ? (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="truncate font-medium text-secondary-900">
                  {selectedAccount.name}
                </span>
                {selectedAccount.companyCode && (
                  <span className="shrink-0 rounded-md bg-secondary-100 px-1.5 py-0.5 font-mono text-[10px] text-secondary-500">
                    {selectedAccount.companyCode}
                  </span>
                )}
              </span>
            ) : (
              <span className="text-secondary-400">Select parent account…</span>
            )}
            <span className="ml-2 flex shrink-0 items-center gap-1">
              {selectedAccount && !disabled && (
                <span
                  role="button"
                  aria-label="Clear selection"
                  tabIndex={0}
                  onClick={handleClear}
                  onKeyDown={(e) =>
                    e.key === 'Enter' && handleClear(e as unknown as React.MouseEvent)
                  }
                  className="rounded-full p-0.5 text-secondary-400 transition-colors hover:text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <X size={14} strokeWidth={2.5} />
                </span>
              )}
              <ChevronsUpDown size={16} className="text-secondary-400" />
            </span>
          </button>
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className={cn(
              'z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-xl border-2 border-secondary-200 bg-white shadow-lg',
              'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
              'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            )}
          >
            {/* Search input inside the dropdown */}
            <div className="border-b-2 border-secondary-100 p-2">
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-autocomplete="list"
                aria-controls={listboxId}
                aria-required={required}
                aria-activedescendant={
                  // Only set after the user presses ↑/↓ (ARIA APG combobox pattern):
                  // pointing at None on open causes screen readers to announce it
                  // without user intent.
                  hasNavigated && activeIndex === -1
                    ? `${listboxId}-option-none`
                    : hasNavigated && activeIndex >= 0 && options[activeIndex]
                      ? `${listboxId}-option-${activeIndex}`
                      : undefined
                }
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setActiveIndex(-1);
                  // Typing resets keyboard-nav state: don't announce "None" to
                  // screen readers until the user presses ↑/↓ again.
                  setHasNavigated(false);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search accounts…"
                className="w-full rounded-lg border-2 border-secondary-200 bg-white px-3 py-2 text-sm outline-none transition-all placeholder:text-secondary-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
              />
            </div>

            {/* Options list */}
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Parent accounts"
              className="max-h-60 overflow-y-auto py-1"
            >
              {/* None option — also reachable via keyboard (activeIndex === -1) */}
              <li
                id={`${listboxId}-option-none`}
                role="option"
                aria-selected={!value}
                onClick={() => {
                  setSelectedAccount(null);
                  onValueChange(null);
                  setOpen(false);
                  setInputValue('');
                }}
                className={cn(
                  'flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm transition-colors',
                  // Priority: selected+focused > selected > focused > default
                  // Merging both states ensures WCAG 2.4.7 Focus Visible is met
                  // even when None is already the selected value.
                  !value && hasNavigated && activeIndex === -1
                    ? 'bg-primary-100 text-primary-700 ring-2 ring-inset ring-primary-400'
                    : !value
                      ? 'bg-primary-50 text-primary-700'
                      : hasNavigated && activeIndex === -1
                        ? 'bg-secondary-50 text-secondary-900'
                        : 'text-secondary-500 hover:bg-secondary-50',
                )}
              >
                <Check size={14} className={cn('shrink-0', !value ? 'opacity-100' : 'opacity-0')} />
                <span className="italic">None (Main Account)</span>
              </li>

              {isLoading ? (
                <li className="flex items-center gap-2 px-4 py-3 text-sm text-secondary-500">
                  <Loader2 size={14} className="animate-spin" />
                  Loading…
                </li>
              ) : options.length === 0 ? (
                <li className="px-4 py-3 text-sm text-secondary-500">No accounts found</li>
              ) : (
                options.map((account, idx) => (
                  <li
                    key={account.id}
                    id={`${listboxId}-option-${idx}`}
                    role="option"
                    aria-selected={value === account.id}
                    onClick={() => handleSelect(account)}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm transition-colors',
                      value === account.id
                        ? 'bg-primary-50 text-primary-700'
                        : activeIndex === idx
                          ? 'bg-secondary-50 text-secondary-900'
                          : 'text-secondary-900 hover:bg-secondary-50',
                    )}
                  >
                    <Check
                      size={14}
                      className={cn('shrink-0', value === account.id ? 'opacity-100' : 'opacity-0')}
                    />
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="truncate font-medium">{account.name}</span>
                      {account.companyCode && (
                        <span className="shrink-0 rounded-md bg-secondary-100 px-1.5 py-0.5 font-mono text-[10px] text-secondary-500">
                          {account.companyCode}
                        </span>
                      )}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      {error && <p className="mt-1.5 text-xs text-danger-600">{error}</p>}
    </div>
  );
}

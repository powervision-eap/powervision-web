'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './button';
import type { ServiceCode } from '@/lib/services/service-codes';
import type { ReferenceItem } from '@/lib/services/reference-data';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AllocationRow {
  rowId: string;
  serviceCodeId: string;
  /** Modality reference-data values that are toggled on (e.g. 'online', 'face_to_face') */
  activeModalities: string[];
  /** Price per modality value — '' means not yet entered */
  modalityPrices: Record<string, number | ''>;
  billingType: 'plan' | 'ppu';
  sessionLimit: number | '';
  /** true → sessionLimit is stored as null (unlimited) */
  unlimited: boolean;
}

export interface ServiceTypeAllocationBuilderProps {
  allocations: AllocationRow[];
  serviceCodes: ServiceCode[];
  modalityItems: ReferenceItem[];
  onChange: (allocations: AllocationRow[]) => void;
  /**
   * When true (default), a price must be entered for each active modality.
   * Set to false for provider forms where pricing is optional.
   */
  priceRequired?: boolean;
  /** When false, hides the Plan/PPU billing toggle column. Default: true. */
  showBilling?: boolean;
  /** When false, hides the Sessions input and Unlimited toggle columns. Default: true. */
  showSessions?: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Short display labels for known modality values. */
const MODALITY_LABELS: Record<string, string> = {
  face_to_face: 'F2F',
  online: 'Online',
  pv_office: 'PV Office',
  client_office: 'Client Site',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ServiceTypeAllocationBuilder({
  allocations,
  serviceCodes,
  modalityItems,
  onChange,
  priceRequired = true,
  showBilling = true,
  showSessions = true,
}: ServiceTypeAllocationBuilderProps) {
  const baseId = useId();

  // Grid template columns — must be complete literal strings for Tailwind detection.
  const gridColsClass =
    showBilling && showSessions
      ? 'lg:grid-cols-[minmax(180px,1fr)_260px_130px_160px_120px_40px]'
      : !showBilling && !showSessions
        ? 'lg:grid-cols-[minmax(180px,1fr)_260px_40px]'
        : showBilling
          ? 'lg:grid-cols-[minmax(180px,1fr)_260px_130px_40px]'
          : 'lg:grid-cols-[minmax(180px,1fr)_260px_160px_120px_40px]';

  const minWidthClass =
    showBilling && showSessions
      ? 'min-w-[900px]'
      : !showBilling && !showSessions
        ? 'min-w-[500px]'
        : showSessions // billing-hidden, sessions-visible → wider due to session input + toggle
          ? 'min-w-[800px]'
          : 'min-w-[700px]'; // billing-visible, sessions-hidden

  const selectedServiceCodeIds = new Set(allocations.map((r) => r.serviceCodeId).filter(Boolean));

  // ── Mutation helpers (all call onChange with a new array) ─────────────────

  const addRow = () => {
    const defaultModalities =
      modalityItems.length > 0
        ? modalityItems.slice(0, 2).map((m) => m.value)
        : ['face_to_face', 'online'];
    onChange([
      ...allocations,
      {
        rowId: crypto.randomUUID(),
        serviceCodeId: '',
        activeModalities: defaultModalities,
        modalityPrices: {},
        billingType: 'plan',
        sessionLimit: '',
        unlimited: false,
      },
    ]);
  };

  const removeRow = (rowId: string) => {
    onChange(allocations.filter((r) => r.rowId !== rowId));
  };

  const updateField = (
    rowId: string,
    field: 'serviceCodeId' | 'sessionLimit' | 'billingType',
    value: string,
  ) => {
    onChange(
      allocations.map((r) => {
        if (r.rowId !== rowId) return r;
        if (field === 'sessionLimit') {
          return { ...r, sessionLimit: value === '' ? '' : Math.max(0, parseInt(value, 10) || 0) };
        }
        if (field === 'billingType') {
          return { ...r, billingType: value as 'plan' | 'ppu' };
        }
        return { ...r, serviceCodeId: value };
      }),
    );
  };

  const toggleModality = (rowId: string, modalityValue: string) => {
    onChange(
      allocations.map((r) => {
        if (r.rowId !== rowId) return r;
        const isActive = r.activeModalities.includes(modalityValue);
        // At least one modality must remain active.
        if (isActive && r.activeModalities.length === 1) return r;
        return {
          ...r,
          activeModalities: isActive
            ? r.activeModalities.filter((m) => m !== modalityValue)
            : [...r.activeModalities, modalityValue],
        };
      }),
    );
  };

  const updateModalityPrice = (rowId: string, modalityValue: string, price: string) => {
    onChange(
      allocations.map((r) => {
        if (r.rowId !== rowId) return r;
        const parsed = price === '' ? '' : Math.max(0, parseFloat(price) || 0);
        return { ...r, modalityPrices: { ...r.modalityPrices, [modalityValue]: parsed } };
      }),
    );
  };

  const toggleUnlimited = (rowId: string) => {
    onChange(
      allocations.map((r) =>
        r.rowId === rowId ? { ...r, unlimited: !r.unlimited, sessionLimit: '' } : r,
      ),
    );
  };

  // Fallback modality list when reference data hasn't loaded yet
  const modalityList: Pick<ReferenceItem, 'value' | 'label'>[] =
    modalityItems.length > 0
      ? modalityItems
      : [
          { value: 'face_to_face', label: 'F2F' },
          { value: 'online', label: 'Online' },
        ];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/40">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-secondary-100 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-secondary-900">Service Types</p>
          <p className="text-xs text-secondary-500">
            {/* Label keys on showSessions only. showBilling=true/showSessions=false still
                reads accurately ("modalities and pricing" is visible). When both=false the
                provider context hides billing/session UI — the generic text is acceptable. */}
            {showSessions
              ? 'Set the allowed number of sessions per service type'
              : 'Configure the modalities and pricing for each service type'}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addRow}
          disabled={serviceCodes.length === 0 || allocations.length >= serviceCodes.length}
        >
          <svg className="mr-1.5 h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Service Type
        </Button>
      </div>

      {/* Empty state */}
      {allocations.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
          <p className="text-sm text-secondary-400">
            No service types added yet.{' '}
            <button
              type="button"
              onClick={addRow}
              className="font-medium text-primary-600 hover:underline"
            >
              Add one
            </button>
            .
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className={cn('divide-y divide-secondary-100', minWidthClass)}>
            {/* Column headers */}
            <div className={cn('hidden items-center gap-3 px-4 py-2 lg:grid', gridColsClass)}>
              <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                Service Type
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                Modality &amp; Price / Session
              </p>
              {showBilling && (
                <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Billing
                </p>
              )}
              {showSessions && (
                <p className="text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Sessions
                </p>
              )}
              {showSessions && <span />}
              <span />
            </div>

            {/* Allocation rows */}
            {allocations.map((row) => {
              const rowInputId = `${baseId}-sessions-${row.rowId}`;
              const unlimitedId = `${baseId}-unlimited-${row.rowId}`;
              const isPPU = row.billingType === 'ppu';
              const sessionLabel = isPPU ? 'cap' : 'included';

              return (
                <div
                  key={row.rowId}
                  className={cn(
                    'flex flex-col gap-3 px-4 py-4 lg:grid lg:items-center lg:py-3',
                    gridColsClass,
                  )}
                >
                  {/* Service type dropdown */}
                  <select
                    value={row.serviceCodeId}
                    onChange={(e) => updateField(row.rowId, 'serviceCodeId', e.target.value)}
                    className={cn(
                      'h-10 w-full rounded-xl border-2 bg-ivory px-3 text-sm text-secondary-900 transition-all duration-200',
                      'focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10',
                      !row.serviceCodeId
                        ? 'border-secondary-200 text-secondary-400'
                        : 'border-secondary-200',
                    )}
                    aria-label="Service type"
                  >
                    <option value="">Select service type…</option>
                    {serviceCodes.map((sc) => (
                      <option
                        key={sc.id}
                        value={sc.id}
                        disabled={selectedServiceCodeIds.has(sc.id) && sc.id !== row.serviceCodeId}
                      >
                        {sc.name}
                        {sc.category ? ` — ${sc.category}` : ''}
                      </option>
                    ))}
                  </select>

                  {/* Modality + Price pairs */}
                  <div className="flex flex-col gap-1.5">
                    {modalityList.map((modItem) => {
                      const active = row.activeModalities.includes(modItem.value);
                      const priceValue = row.modalityPrices[modItem.value] ?? '';
                      const displayLabel = MODALITY_LABELS[modItem.value] ?? modItem.label;
                      const showPriceError = priceRequired && active && priceValue === '';

                      return (
                        <div key={modItem.value} className="flex h-9 items-center gap-2">
                          {/* Modality toggle chip */}
                          <button
                            type="button"
                            onClick={() => toggleModality(row.rowId, modItem.value)}
                            aria-pressed={active}
                            className={cn(
                              'h-9 w-16 shrink-0 rounded-xl border-2 text-xs font-semibold transition-all duration-200',
                              active
                                ? 'border-moonstone bg-moonstone/90 text-ivory shadow-sm'
                                : 'border-secondary-200 bg-secondary-50 text-secondary-400 hover:text-secondary-600',
                            )}
                          >
                            {displayLabel}
                          </button>

                          {/* Price input */}
                          <div
                            className={cn(
                              'flex h-9 flex-1 overflow-hidden rounded-xl border-2 transition-all duration-200',
                              !active
                                ? 'border-secondary-100'
                                : showPriceError
                                  ? 'border-danger-400 ring-2 ring-danger-400/20'
                                  : 'border-secondary-200',
                            )}
                          >
                            <div
                              className={cn(
                                'flex shrink-0 items-center border-r-2 px-2 text-xs font-medium transition-colors duration-200',
                                !active
                                  ? 'border-secondary-100 bg-secondary-50/50 text-secondary-300'
                                  : showPriceError
                                    ? 'border-danger-300 bg-danger-50 text-danger-500'
                                    : 'border-secondary-200 bg-secondary-50 text-secondary-600',
                              )}
                            >
                              PHP
                            </div>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              disabled={!active}
                              value={priceValue}
                              onChange={(e) =>
                                updateModalityPrice(row.rowId, modItem.value, e.target.value)
                              }
                              placeholder="0.00"
                              aria-label={`${displayLabel} price per session`}
                              aria-required={priceRequired && active}
                              className={cn(
                                'h-full w-full bg-ivory px-2 text-sm transition-colors duration-200 focus:outline-none',
                                active
                                  ? 'text-secondary-900 placeholder:text-secondary-300'
                                  : 'cursor-not-allowed bg-secondary-50/50 text-secondary-300 placeholder:text-secondary-200',
                              )}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className={cn(
                      'flex flex-wrap items-center gap-2 lg:contents',
                      !showBilling && !showSessions && 'justify-end',
                    )}
                  >
                    {/* Billing type pill */}
                    {showBilling && (
                      <div className="flex h-10 w-28 shrink-0 rounded-xl border-2 border-secondary-200 bg-secondary-50 p-0.5 lg:w-auto">
                        {(['plan', 'ppu'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => updateField(row.rowId, 'billingType', type)}
                            className={cn(
                              'flex-1 rounded-[9px] text-xs font-semibold transition-all duration-200',
                              row.billingType === type
                                ? type === 'ppu'
                                  ? 'bg-bronze text-ivory shadow-sm'
                                  : 'bg-primary-600 text-ivory shadow-sm'
                                : 'text-secondary-500 hover:text-secondary-700',
                            )}
                            aria-pressed={row.billingType === type}
                          >
                            {type === 'plan' ? 'Plan' : 'PPU'}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Sessions input + Unlimited toggle */}
                    {showSessions && (
                      <>
                        {/* Sessions input */}
                        <div className="min-w-[120px] flex-1 lg:flex-none">
                          {row.unlimited ? (
                            <div className="flex h-10 items-center justify-center gap-1.5 rounded-xl border-2 border-primary-200 bg-primary-50 px-3">
                              <span className="text-base font-semibold leading-none text-primary-600">
                                ∞
                              </span>
                              <span className="text-xs font-medium text-primary-600">
                                Unlimited
                              </span>
                            </div>
                          ) : (
                            <div className="relative">
                              <input
                                id={rowInputId}
                                type="number"
                                min={0}
                                value={row.sessionLimit}
                                onChange={(e) =>
                                  updateField(row.rowId, 'sessionLimit', e.target.value)
                                }
                                placeholder="e.g. 6"
                                aria-label={isPPU ? 'Session cap' : 'Included sessions'}
                                className={cn(
                                  'h-10 w-full rounded-xl border-2 bg-ivory px-3 text-sm text-secondary-900',
                                  'transition-all duration-200 focus:outline-none focus:ring-4',
                                  row.sessionLimit === ''
                                    ? 'placeholder:text-danger-300 border-danger-400 focus:border-danger-500 focus:ring-danger-400/20'
                                    : isPPU
                                      ? 'border-bronze/40 pr-12 placeholder:text-secondary-400 focus:border-bronze focus:ring-bronze/10'
                                      : 'border-secondary-200 pr-[72px] placeholder:text-secondary-400 focus:border-primary-500 focus:ring-primary-500/10',
                                )}
                              />
                              <span
                                className={cn(
                                  'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs',
                                  row.sessionLimit === ''
                                    ? 'text-danger-400'
                                    : isPPU
                                      ? 'text-bronze/70'
                                      : 'text-secondary-400',
                                )}
                              >
                                {row.sessionLimit === '' ? 'required' : sessionLabel}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Unlimited toggle */}
                        <label
                          htmlFor={unlimitedId}
                          className="flex shrink-0 cursor-pointer select-none items-center gap-2"
                        >
                          <div className="relative">
                            <input
                              id={unlimitedId}
                              type="checkbox"
                              checked={row.unlimited}
                              onChange={() => toggleUnlimited(row.rowId)}
                              className="sr-only"
                            />
                            <div
                              className={cn(
                                'h-5 w-9 rounded-full border-2 transition-all duration-200',
                                row.unlimited
                                  ? 'border-primary-500 bg-primary-500'
                                  : 'border-secondary-300 bg-ivory',
                              )}
                            />
                            <div
                              className={cn(
                                'absolute top-0.5 h-4 w-4 rounded-full bg-ivory shadow-sm transition-all duration-200',
                                row.unlimited ? 'left-[18px]' : 'left-0.5',
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              'text-xs font-medium transition-colors duration-200',
                              row.unlimited ? 'text-primary-600' : 'text-secondary-500',
                            )}
                          >
                            Unlimited
                          </span>
                        </label>
                      </>
                    )}

                    {/* Remove row */}
                    <button
                      type="button"
                      onClick={() => removeRow(row.rowId)}
                      aria-label="Remove service type"
                      className="hover:border-danger-300 ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-secondary-200 text-secondary-400 transition-all duration-200 hover:bg-danger-50 hover:text-danger-600 lg:ml-0"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

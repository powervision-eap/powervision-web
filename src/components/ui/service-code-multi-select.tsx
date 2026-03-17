'use client';

import { useState, useEffect, useRef } from 'react';
import { serviceCodesService, ServiceCode } from '@/lib/services/service-codes';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/cn';
import { Label } from './input';

export interface ServiceCodeMultiSelectProps {
  filterCategories?: string[];
  selected: string[];
  onChange: (ids: string[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function ServiceCodeMultiSelect({
  filterCategories = [],
  selected,
  onChange,
  label,
  hint,
  disabled,
  placeholder = 'Search service types…',
}: ServiceCodeMultiSelectProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<ServiceCode[]>([]);
  const [selectedItems, setSelectedItems] = useState<ServiceCode[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (disabled) return;
    const controller = new AbortController();
    setLoading(true);
    const params: { search?: string; categories?: string; limit: number } = { limit: 20 };
    if (debouncedQuery.trim()) params.search = debouncedQuery.trim();
    if (filterCategories.length) params.categories = filterCategories.join(',');
    serviceCodesService
      .list(params, controller.signal)
      .then((res) => {
        setSuggestions((res.data.data ?? []).filter((sc) => !selected.includes(sc.id)));
        setLoading(false);
        setOpen(true);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name !== 'CanceledError') setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, filterCategories.join(','), disabled]);

  useEffect(() => {
    if (selected.length === 0) {
      setSelectedItems([]);
      return;
    }
    const missing = selected.filter((id) => !selectedItems.some((s) => s.id === id));
    if (missing.length === 0) {
      setSelectedItems((prev) => prev.filter((s) => selected.includes(s.id)));
      return;
    }
    serviceCodesService
      .list({ limit: 100 })
      .then((res) => {
        setSelectedItems((res.data.data ?? []).filter((sc) => selected.includes(sc.id)));
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected.join(',')]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const add = (sc: ServiceCode) => {
    onChange([...selected, sc.id]);
    setSuggestions((prev) => prev.filter((s) => s.id !== sc.id));
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="w-full" ref={containerRef}>
      {label && <Label>{label}</Label>}
      {hint && <p className="mb-2 text-sm text-secondary-500">{hint}</p>}
      {selectedItems.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {selectedItems.map((sc) => (
            <span
              key={sc.id}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-primary-200 bg-primary-50 px-3 py-1.5 text-sm font-medium text-primary-700"
            >
              {sc.name}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => onChange(selected.filter((s) => s !== sc.id))}
                  className="ml-1 text-primary-400 transition-colors hover:text-danger-500"
                  aria-label={`Remove ${sc.name}`}
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="relative">
        <input
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim()) setOpen(true);
          }}
          onFocus={() => {
            if (query.trim() || suggestions.length > 0) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          className={cn(
            'w-full rounded-xl border-2 border-secondary-200 bg-white px-4 py-3 text-sm transition-all duration-200 placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/10',
            disabled && 'cursor-not-allowed bg-secondary-50 text-secondary-500',
          )}
        />
        {open && !disabled && (
          <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border-2 border-secondary-200 bg-white shadow-xl">
            {loading && <div className="px-4 py-3 text-sm text-secondary-500">Searching…</div>}
            {!loading && suggestions.length === 0 && (
              <div className="px-4 py-3 text-sm text-secondary-400">
                {query.trim() ? 'No matching service types found.' : 'No service types available.'}
              </div>
            )}
            {!loading && suggestions.length > 0 && (
              <ul className="max-h-56 overflow-y-auto py-1.5">
                {suggestions.map((sc) => (
                  <li key={sc.id}>
                    <button
                      type="button"
                      onClick={() => add(sc)}
                      className="w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-primary-50 hover:text-primary-900"
                    >
                      <span className="font-medium">{sc.name}</span>
                      {sc.code && (
                        <span className="ml-2 text-xs text-secondary-400">{sc.code}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

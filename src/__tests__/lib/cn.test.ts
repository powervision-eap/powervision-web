import { cn } from '@/lib/cn';

describe('cn utility', () => {
  it('returns empty string for no arguments', () => {
    expect(cn()).toBe('');
  });

  it('merges multiple class strings', () => {
    const result = cn('text-red-500', 'bg-blue-500', 'font-bold');
    expect(result).toBe('text-red-500 bg-blue-500 font-bold');
  });

  it('resolves tailwind conflicts by keeping the last value', () => {
    expect(cn('p-4', 'p-6')).toBe('p-6');
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    expect(cn('mt-2', 'mt-4')).toBe('mt-4');
    expect(cn('px-4', 'px-8')).toBe('px-8');
  });

  it('handles conditional classes with falsy values', () => {
    expect(cn('text-red-500', null)).toBe('text-red-500');
    expect(cn('text-red-500', undefined)).toBe('text-red-500');
    expect(cn('text-red-500', false)).toBe('text-red-500');
    expect(cn('text-red-500', 0)).toBe('text-red-500');
    expect(cn('text-red-500', '')).toBe('text-red-500');
  });

  it('handles conditional class objects', () => {
    expect(cn('base', { 'text-bold': true, 'text-italic': false })).toBe(
      'base text-bold'
    );
  });

  it('handles array inputs', () => {
    expect(cn(['text-red-500', 'bg-blue-500'])).toBe(
      'text-red-500 bg-blue-500'
    );
    expect(cn(['p-4', 'p-6'])).toBe('p-6');
  });

  it('handles mixed inputs: strings, arrays, objects, and falsy values', () => {
    const result = cn(
      'base-class',
      ['array-class'],
      { 'object-class': true, 'skipped-class': false },
      null,
      undefined,
      'final-class'
    );
    expect(result).toBe('base-class array-class object-class final-class');
  });

  it('handles complex tailwind merge scenarios', () => {
    // Conflicting margin/padding
    expect(cn('mx-4 my-2', 'mx-8')).toBe('my-2 mx-8');
    // Conflicting text colors
    expect(cn('text-primary-600', 'text-secondary-900')).toBe(
      'text-secondary-900'
    );
  });
});

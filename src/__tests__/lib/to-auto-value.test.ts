import { toAutoValue } from '@/lib/to-auto-value';

describe('toAutoValue', () => {
  it('lowercases the label', () => {
    expect(toAutoValue('Engineering')).toBe('engineering');
  });

  it('replaces spaces with underscores', () => {
    expect(toAutoValue('Full Time')).toBe('full_time');
  });

  it('replaces multiple spaces with a single underscore', () => {
    expect(toAutoValue('New   York')).toBe('new_york');
  });

  it('strips special characters', () => {
    expect(toAutoValue('North & South')).toBe('north__south');
  });

  it('preserves digits', () => {
    expect(toAutoValue('Level 3')).toBe('level_3');
  });

  it('returns empty string for special-char-only input', () => {
    expect(toAutoValue('###')).toBe('');
    expect(toAutoValue('@@@')).toBe('');
    expect(toAutoValue('!!!')).toBe('');
  });

  it('handles already-lowercase input', () => {
    expect(toAutoValue('sales')).toBe('sales');
  });

  it('handles mixed case with underscores', () => {
    expect(toAutoValue('Cost_Center')).toBe('cost_center');
  });
});

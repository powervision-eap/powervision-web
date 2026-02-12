import { useAuthStore, useUIStore } from '@/stores';

describe('stores barrel exports', () => {
  it('exports useAuthStore', () => {
    expect(useAuthStore).toBeDefined();
    expect(typeof useAuthStore).toBe('function');
  });

  it('exports useUIStore', () => {
    expect(useUIStore).toBeDefined();
    expect(typeof useUIStore).toBe('function');
  });
});

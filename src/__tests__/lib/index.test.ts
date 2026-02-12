import {
  api,
  authApi,
  getErrorMessage,
  isAuthenticated,
  getSession,
  cn,
  APP_NAME,
  loginSchema,
} from '@/lib';

describe('lib barrel exports', () => {
  it('exports api client', () => {
    expect(api).toBeDefined();
  });

  it('exports authApi client', () => {
    expect(authApi).toBeDefined();
  });

  it('exports getErrorMessage utility', () => {
    expect(getErrorMessage).toBeDefined();
    expect(typeof getErrorMessage).toBe('function');
  });

  it('exports isAuthenticated utility', () => {
    expect(isAuthenticated).toBeDefined();
    expect(typeof isAuthenticated).toBe('function');
  });

  it('exports getSession utility', () => {
    expect(getSession).toBeDefined();
    expect(typeof getSession).toBe('function');
  });

  it('exports cn utility', () => {
    expect(cn).toBeDefined();
    expect(typeof cn).toBe('function');
  });

  it('exports APP_NAME constant', () => {
    expect(APP_NAME).toBeDefined();
    expect(typeof APP_NAME).toBe('string');
  });

  it('exports loginSchema', () => {
    expect(loginSchema).toBeDefined();
  });
});

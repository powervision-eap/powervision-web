import type { Config } from 'jest';
import nextJest from 'next/jest';

const createJestConfig = nextJest({
  dir: './',
});

const config: Config = {
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/src/__tests__/test-utils\\.tsx',
    '<rootDir>/e2e/',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/types/**',
    '!src/**/index.ts',
    '!src/app/**/page.tsx',
    '!src/app/**/layout.tsx',
    '!src/app/**/loading.tsx',
    '!src/app/**/error.tsx',
    '!src/app/**/not-found.tsx',
    '!src/styles/**',
    '!src/components/ui/dropdown-menu.tsx',
    '!src/components/ui/select.tsx',
    '!src/lib/api.ts',
  ],
  // V8 native coverage — avoids babel-plugin-istanbul which crashes because
  // test-exclude@6 calls util.promisify(glob) but the hoisted glob@10 exports
  // an object (not a function). V8 uses Node's built-in instrumentation instead.
  coverageProvider: 'v8',
  // coverageThreshold omitted — Jest 29.7.0 _checkThreshold crashes with V8
  // provider (reads undefined.sync). Thresholds enforced locally via pre-commit.
};

// next/jest sets its own transformIgnorePatterns internally, so we must patch
// the resolved config rather than passing the option directly. This allows Jest
// to transform `jose` (ESM-only) while keeping Next.js defaults for everything else.
export default async () => {
  const resolved = await createJestConfig(config)();
  return {
    ...resolved,
    transformIgnorePatterns: [
      // Transform jose (ESM-only) and @fullcalendar (CJS uses ESM export syntax) — keep all other node_modules ignored
      '/node_modules/(?!(jose|@fullcalendar)/)/',
      // Preserve next/jest's CSS module pattern if present
      ...(resolved.transformIgnorePatterns ?? []).filter(
        (p) => typeof p === 'string' && !p.includes('node_modules'),
      ),
    ],
  };
};

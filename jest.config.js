/**
 * Unit tests run in Node via ts-jest (transpile-only). Native modules are
 * mocked in jest.setup.ts, so the suite exercises pure logic — the upload
 * state machine, backoff, queue orchestration, and SQL builders — without a
 * device or the React Native runtime.
 */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      { isolatedModules: true, tsconfig: { jsx: 'react-jsx', esModuleInterop: true } },
    ],
  },
};

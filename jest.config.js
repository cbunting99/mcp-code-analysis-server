module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: [
    'packages/**/__tests__/**/*.[jt]s?(x)',
    'packages/**/*.(spec|test).[jt]s?(x)'
  ],
  collectCoverageFrom: [
    'packages/**/*.ts',
    '!packages/**/*.d.ts'
  ],
  moduleFileExtensions: ['ts', 'js', 'json'],
  transform: {
    '^.+\\.ts$': 'ts-jest'
  }
};

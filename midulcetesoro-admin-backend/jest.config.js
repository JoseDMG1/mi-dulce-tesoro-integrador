module.exports = {
  testMatch: ['<rootDir>/src/**/*.test.ts'],
  testEnvironment: 'node',
  preset: 'ts-jest',
  collectCoverageFrom: [
    '<rootDir>/src/utils/constants/prompts/intent-classification.prompt.ts',
    '<rootDir>/src/utils/constants/prompts/response-generation.prompt.ts',
    '<rootDir>/src/clients/deepseek.client.ts',
    '<rootDir>/src/core/usecases/chat.usecase.ts',
  ],
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/build/',
    '<rootDir>/dist/',
  ],
  coverageThreshold: {
    global: {
      statements: 80,
      functions: 80,
      branches: 80,
      lines: 80,
    },
  },
  silent: false,
  detectOpenHandles: true,
  verbose: true,
  cache: false,
}

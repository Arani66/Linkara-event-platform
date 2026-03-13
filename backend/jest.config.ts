import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  clearMocks: true,
  setupFilesAfterEnv: ['<rootDir>/tests/jest.setup.ts'],
  collectCoverageFrom: ['middleware/**/*.ts', 'routes/**/*.ts', 'app.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
};

export default config;

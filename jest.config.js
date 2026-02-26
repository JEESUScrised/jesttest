/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: ['utils.js', 'hysteria2-parser.js', '!**/node_modules/**'],
  coverageDirectory: 'coverage',
  verbose: true,
};


module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'backend/src/**/*.js',
    '!backend/src/config/**'
  ],
  coverageDirectory: 'coverage',
  clearMocks: true
};

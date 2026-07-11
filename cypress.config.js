const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    viewportWidth: 1280,
    viewportHeight: 900,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 15000,
    video: true,
    screenshotOnRunFailure: true,
    specPattern: 'cypress/integration/**/*.spec.js',
    supportFile: 'cypress/support/e2e.js',
    env: {
      apiUrl: 'http://localhost:3010',
      positionId: 1,
      positionTitle: 'Senior Full-Stack Engineer',
    },
    setupNodeEvents(on, config) {
      return config;
    },
  },
});

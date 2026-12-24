const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173' },
  webServer: {
    command: 'node server.js',
    cwd: __dirname,
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'problems', testMatch: 'problems.spec.js' },
    { name: 'android', testIgnore: 'problems.spec.js', use: { ...devices['Pixel 7'] } },
    // Safari's engine. Runs on GitHub; to run it on your computer: npx playwright install webkit
    ...(process.env.CI
      ? [{ name: 'iphone', testIgnore: 'problems.spec.js', use: { ...devices['iPhone 13'] } }]
      : []),
  ],
});

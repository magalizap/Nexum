import { defineConfig } from 'cypress';

// Requires `npm start` running (http://localhost:4200, development environment).
// The tests fake Supabase entirely: they never touch the real database (see cypress/support/fake-supabase.ts).
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    viewportWidth: 1280,
    viewportHeight: 800,
  },
});

import { defineConfig } from 'cypress';

// Requiere `npm start` corriendo (http://localhost:4200, entorno de desarrollo).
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

import { FakeBackend, fakeSession, installFakeSupabase, NOW, Seed, SUPABASE_REF } from './fake-supabase';

export let currentBackend: FakeBackend | null = null;

declare global {
  namespace Cypress {
    interface Chainable {
      /** Fake backend + signed-in session + fixed date (2026-12-09). Returns the backend so it can be inspected. */
      setup(seed?: Seed, opts?: { loggedIn?: boolean }): Chainable<FakeBackend>;
      /** Types into an amount field (es-AR format). */
      money(label: string): Chainable<JQuery<HTMLElement>>;
      /** The fake database of the running test. */
      backend(): Chainable<FakeBackend>;
    }
  }
}

Cypress.Commands.add('setup', (seed: Seed = {}, opts = {}) => {
  const db = new FakeBackend(seed);
  currentBackend = db;
  cy.clock(new Date(NOW).getTime(), ['Date']); // Date only: "today" is always 2026-12-09
  installFakeSupabase(db);
  if (opts.loggedIn !== false) {
    cy.on('window:before:load', (win) => win.localStorage.setItem(`sb-${SUPABASE_REF}-auth-token`, JSON.stringify(fakeSession())));
  }
  return cy.wrap(db, { log: false });
});

Cypress.Commands.add('money', (label: string) => cy.contains('label', label).find<HTMLElement>('input'));
Cypress.Commands.add('backend', () => cy.wrap(currentBackend as FakeBackend, { log: false }));

export {};

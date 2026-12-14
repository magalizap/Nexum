import { currentBackend } from './commands';
import './commands';

// No test may have called Supabase without faking it (protects the real project).
afterEach(() => {
  expect(currentBackend?.failures ?? [], 'llamadas a Supabase sin simular').to.deep.equal([]);
});

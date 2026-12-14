import { wrapFetchForExpiredSession } from './session-fetch';

const respond = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status });

describe('wrapFetchForExpiredSession (22.1)', () => {
  it('notifies when the JWT has expired', async () => {
    const onExpired = vi.fn();
    const f = wrapFetchForExpiredSession(onExpired, respond(401, { code: 'PGRST301', message: 'JWT expired' }));
    const res = await f('https://x.supabase.co/rest/v1/incomes');
    expect(res.status).toBe(401);
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('does not notify on a permissions 401 or on successful responses', async () => {
    const onExpired = vi.fn();
    await wrapFetchForExpiredSession(onExpired, respond(401, { code: '42501' }))('https://x/rest/v1/incomes');
    await wrapFetchForExpiredSession(onExpired, respond(200, []))('https://x/rest/v1/incomes');
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('ignores auth endpoints (a failed login is not an expired session)', async () => {
    const onExpired = vi.fn();
    await wrapFetchForExpiredSession(onExpired, respond(401, { message: 'JWT expired' }))('https://x/auth/v1/token');
    expect(onExpired).not.toHaveBeenCalled();
  });
});

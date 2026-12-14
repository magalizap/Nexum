/**
 * Wraps fetch to detect session expiry (task 22.1): PostgREST responds 401 with
 * code PGRST301 / "JWT expired". In that case it notifies once and the caller decides what to do.
 * A 401 caused by an anonymous user lacking permissions does not trigger the notice.
 */
export function wrapFetchForExpiredSession(
  onExpired: () => void,
  baseFetch: typeof fetch = (...args) => fetch(...args),
): typeof fetch {
  return async (input, init) => {
    const res = await baseFetch(input, init);
    if (res.status === 401) {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (!url.includes('/auth/v1/')) {
        const body = await res.clone().json().catch(() => null);
        if (body?.code === 'PGRST301' || /jwt expired/i.test(body?.message ?? '')) onExpired();
      }
    }
    return res;
  };
}

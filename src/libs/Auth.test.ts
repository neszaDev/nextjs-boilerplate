import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SessionTokens } from './Auth';
import {
  ACCESS_TOKEN_COOKIE,
  isSecureAppUrl,
  REFRESH_TOKEN_COOKIE,
  sessionCookies,
  shareRefresh,
  toSessionTokens,
} from './Auth';

const tokens = {
  accessToken: 'access',
  expiresIn: 900,
  refreshToken: 'refresh',
  refreshExpiresIn: 2_592_000,
};

describe('Auth', () => {
  describe(sessionCookies, () => {
    it('expires the access cookie 30 seconds before the token', () => {
      const [access] = sessionCookies(tokens, false);

      expect(access).toMatchObject({ name: ACCESS_TOKEN_COOKIE, value: 'access', maxAge: 870 });
    });

    it('expires the refresh cookie with the refresh token', () => {
      const [, refresh] = sessionCookies(tokens, false);

      expect(refresh).toMatchObject({ name: REFRESH_TOKEN_COOKIE, maxAge: 2_592_000 });
    });

    it('marks both cookies httpOnly, lax and site-wide', () => {
      for (const cookie of sessionCookies(tokens, true)) {
        expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'lax', path: '/', secure: true });
      }
    });

    it('never produces a non-positive access maxAge for very short tokens', () => {
      const [access] = sessionCookies({ ...tokens, expiresIn: 10 }, false);

      expect(access?.maxAge).toBe(1);
    });
  });

  describe(toSessionTokens, () => {
    it('returns tokens when every field is present', () => {
      expect(toSessionTokens({ ...tokens, tokenType: 'Bearer' })).toStrictEqual(tokens);
    });

    it('returns undefined when a field is missing', () => {
      expect(toSessionTokens({ ...tokens, refreshToken: undefined })).toBeUndefined();
      expect(toSessionTokens()).toBeUndefined();
    });
  });

  describe(isSecureAppUrl, () => {
    it('requires Secure cookies only over https', () => {
      expect(isSecureAppUrl('https://app.example.com')).toBeTruthy();
      expect(isSecureAppUrl('http://localhost:3000')).toBeFalsy();
    });
  });

  describe(shareRefresh, () => {
    type Backend = (token: string) => Promise<SessionTokens | undefined>;
    const backendReturning = () => vi.fn<Backend>().mockResolvedValue(tokens);

    afterEach(() => {
      vi.useRealTimers();
    });

    it('calls the backend once for concurrent refreshes of one token', async () => {
      const backend = backendReturning();
      const refresh = shareRefresh(backend);

      const results = await Promise.all([refresh('old'), refresh('old'), refresh('old')]);

      expect(backend).toHaveBeenCalledOnce();
      expect(results).toStrictEqual([tokens, tokens, tokens]);
    });

    it('reuses a finished refresh for requests that still carry the old token', async () => {
      vi.useFakeTimers();
      const backend = backendReturning();
      const refresh = shareRefresh(backend);
      await refresh('old');

      vi.advanceTimersByTime(5000);

      await expect(refresh('old')).resolves.toStrictEqual(tokens);
      expect(backend).toHaveBeenCalledOnce();
    });

    it('calls the backend again once the reuse window has passed', async () => {
      vi.useFakeTimers();
      const backend = backendReturning();
      const refresh = shareRefresh(backend);
      await refresh('old');

      vi.advanceTimersByTime(10_001);
      await refresh('old');

      expect(backend).toHaveBeenCalledTimes(2);
    });

    it('lets the next request retry after a failed refresh', async () => {
      const backend = vi.fn<Backend>();
      backend.mockResolvedValueOnce(toSessionTokens()).mockResolvedValueOnce(tokens);
      const refresh = shareRefresh(backend);

      await expect(refresh('old')).resolves.toBeUndefined();
      await expect(refresh('old')).resolves.toStrictEqual(tokens);
    });

    it('keeps refreshes of different tokens apart', async () => {
      const backend = backendReturning();
      const refresh = shareRefresh(backend);

      await Promise.all([refresh('a'), refresh('b')]);

      expect(backend).toHaveBeenCalledTimes(2);
    });
  });
});

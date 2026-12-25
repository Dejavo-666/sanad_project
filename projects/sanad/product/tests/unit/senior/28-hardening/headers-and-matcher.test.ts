import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy, buildStaticSecurityHeaders, isHttpsAppUrl } from '@/server/security-headers';
import { GET as healthGet } from '@/app/api/health/route';

function directive(policy: string, name: string): string {
  const found = policy
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name} `) || part === name);
  return found ?? '';
}

describe('security headers and page CSP', () => {
  it('builds the strict production policy with a nonce and no unsafe-eval', () => {
    const policy = buildContentSecurityPolicy({ nonce: 'nonce-value' });
    expect(directive(policy, 'default-src')).toBe("default-src 'self'");
    expect(directive(policy, 'script-src')).toBe(
      "script-src 'self' 'nonce-nonce-value' 'strict-dynamic'",
    );
    expect(policy).not.toContain("'unsafe-eval'");
    expect(directive(policy, 'style-src')).toBe(
      "style-src 'self' 'unsafe-inline'",
    );
    expect(directive(policy, 'style-src')).not.toContain('nonce-');
    expect(directive(policy, 'img-src')).toBe("img-src 'self' blob: data:");
    expect(directive(policy, 'media-src')).toBe(
      "media-src 'self' blob: data:",
    );
    expect(directive(policy, 'font-src')).toBe("font-src 'self'");
    expect(directive(policy, 'connect-src')).toBe("connect-src 'self'");
    expect(directive(policy, 'frame-src')).toBe("frame-src 'self'");
    expect(directive(policy, 'worker-src')).toBe("worker-src 'self'");
    expect(directive(policy, 'manifest-src')).toBe("manifest-src 'self'");
    expect(directive(policy, 'object-src')).toBe("object-src 'none'");
    expect(directive(policy, 'base-uri')).toBe("base-uri 'none'");
    expect(directive(policy, 'form-action')).toBe("form-action 'self'");
    expect(directive(policy, 'frame-ancestors')).toBe(
      "frame-ancestors 'none'",
    );
    expect(policy).not.toContain('upgrade-insecure-requests');
  });

  it('adds unsafe-eval only in development and https upgrades only for https', () => {
    const dev = buildContentSecurityPolicy({
      nonce: 'nonce-value',
      isDevelopment: true,
    });
    expect(directive(dev, 'script-src')).toContain("'unsafe-eval'");
    const https = buildContentSecurityPolicy({
      nonce: 'nonce-value',
      isHttps: true,
    });
    expect(https).toContain('upgrade-insecure-requests');
    const http = buildContentSecurityPolicy({
      nonce: 'nonce-value',
      isHttps: false,
    });
    expect(http).not.toContain('upgrade-insecure-requests');
  });

  it('adds the static headers for every path and HSTS only for https', () => {
    expect(isHttpsAppUrl('https://sanad.example')).toBe(true);
    expect(isHttpsAppUrl('http://localhost:3000')).toBe(false);
    const httpHeaders = Object.fromEntries(
      buildStaticSecurityHeaders('http://localhost:3000').map((entry) => [
        entry.key,
        entry.value,
      ]),
    );
    expect(httpHeaders['Referrer-Policy']).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(httpHeaders['X-Content-Type-Options']).toBe('nosniff');
    expect(httpHeaders['Permissions-Policy']).toBe(
      'camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()',
    );
    expect(httpHeaders['Strict-Transport-Security']).toBeUndefined();

    const httpsHeaders = Object.fromEntries(
      buildStaticSecurityHeaders('https://sanad.example').map((entry) => [
        entry.key,
        entry.value,
      ]),
    );
    expect(httpsHeaders['Strict-Transport-Security']).toBe(
      'max-age=31536000; includeSubDomains',
    );

    const configSource = fs.readFileSync(
      path.join(process.cwd(), 'src/proxy.ts'),
      'utf8',
    );
    expect(configSource).toContain(
      'new NextRequest(request, { headers: requestHeaders })',
    );
    expect(configSource).toContain(
      "response.headers.set('Content-Security-Policy', csp)",
    );
  });

  it('keeps the health route public, small and uncached', async () => {
    const response = healthGet();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    await expect(response.json()).resolves.toEqual({
      ok: true,
      app: 'sanad',
    });
  });

  it('keeps the CSP matcher on every locale catch-all page address', () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/proxy.ts'),
      'utf8',
    );
    const raw = /matcher:\s*'((?:[^'\\]|\\.)*)'/.exec(source)?.[1];
    expect(raw, 'proxy matcher literal').toBeTruthy();
    const matcher = JSON.parse(`"${raw ?? ''}"`) as string;
    const matches = (urlPath: string): boolean =>
      new RegExp(`^${matcher}$`).test(urlPath);

    // Static files and framework paths stay outside the page middleware.
    expect(matches('/api/health')).toBe(false);
    expect(matches('/_next/static/chunk.js')).toBe(false);
    expect(matches('/manifest.webmanifest')).toBe(false);
    expect(matches('/icons/icon-192.png')).toBe(false);

    // The catch-all page under a locale can receive any dot address, so it
    // must still pass through the nonce/CSP middleware.
    expect(matches('/en/missing.page')).toBe(true);
    for (const suffix of ['js', 'json', 'css', 'png', 'pdf', 'txt']) {
      expect(
        matches(`/en/missing.${suffix}`),
        `/en/missing.${suffix} must not skip the page CSP middleware`,
      ).toBe(true);
    }
  });
});

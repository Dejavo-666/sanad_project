export const NONCE_HEADER = 'x-nonce';

export type SecurityHeaderOptions = {
  nonce?: string;
  isDevelopment?: boolean;
  isHttps?: boolean;
};

export function buildContentSecurityPolicy(
  options: SecurityHeaderOptions = {},
): string {
  const scriptSources = ["'self'"];
  if (options.nonce) {
    scriptSources.push(`'nonce-${options.nonce}'`, "'strict-dynamic'");
  }
  if (options.isDevelopment) {
    scriptSources.push("'unsafe-eval'");
  }

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSources.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (options.isHttps) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

export const PERMISSIONS_POLICY = [
  'camera=(self)',
  'microphone=(self)',
  'screen-wake-lock=(self)',
  'geolocation=()',
  'payment=()',
  'usb=()',
].join(', ');

export const REFERRER_POLICY = 'strict-origin-when-cross-origin';
export const HSTS_HEADER_VALUE = 'max-age=31536000; includeSubDomains';

export function isHttpsAppUrl(appUrl: string | undefined): boolean {
  return (appUrl ?? '').trim().startsWith('https://');
}

export type HeaderEntry = { key: string; value: string };

export function buildStaticSecurityHeaders(
  appUrl: string | undefined,
): HeaderEntry[] {
  const headers: HeaderEntry[] = [
    { key: 'Referrer-Policy', value: REFERRER_POLICY },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
  ];

  if (isHttpsAppUrl(appUrl)) {
    headers.push({ key: 'Strict-Transport-Security', value: HSTS_HEADER_VALUE });
  }

  return headers;
}

import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import {
  buildContentSecurityPolicy,
  isHttpsAppUrl,
  NONCE_HEADER,
} from './server/security-headers';

const intlMiddleware = createMiddleware(routing);

function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export default function proxy(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === 'development',
    isHttps: isHttpsAppUrl(process.env.APP_URL),
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(NONCE_HEADER, nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = intlMiddleware(
    new NextRequest(request, { headers: requestHeaders }),
  );
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  // Skip API and framework paths, the manifest, the icons folder and root
  // static files by extension. A locale-prefixed page such as the catch-all
  // page may contain any dot, so its address is not skipped just for having a
  // dot.
  matcher:
    '/((?!api|_next|_vercel|manifest\\.webmanifest|icons/|[^/]*\\.js|[^/]*\\.mjs|[^/]*\\.css|[^/]*\\.map|[^/]*\\.png|[^/]*\\.jpg|[^/]*\\.jpeg|[^/]*\\.gif|[^/]*\\.webp|[^/]*\\.avif|[^/]*\\.svg|[^/]*\\.ico|[^/]*\\.woff|[^/]*\\.woff2|[^/]*\\.ttf|[^/]*\\.otf|[^/]*\\.eot|[^/]*\\.mp4|[^/]*\\.webm|[^/]*\\.mp3|[^/]*\\.wav|[^/]*\\.ogg|[^/]*\\.pdf|[^/]*\\.txt|[^/]*\\.xml|[^/]*\\.json|[^/]*\\.webmanifest).*)',
};

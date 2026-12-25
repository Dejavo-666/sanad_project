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
  // Left out: the API, the framework's own files, the manifest, the icons
  // folder and the two icon files browsers ask for at the root. Everything else
  // is a page address, even when it holds a dot or looks like a file: it gets
  // the language redirect and the page security headers.
  matcher:
    '/((?!api(?:/|$)|_next/|_vercel/|manifest\\.webmanifest$|icons/|icon\\.svg$|apple-icon|favicon\\.ico$).*)',
};

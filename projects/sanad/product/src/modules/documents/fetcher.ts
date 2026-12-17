import 'server-only';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import type { Readable } from 'node:stream';
import { AppError, isAppError } from '@/lib/errors';
import {
  assertRobotsAllowed,
  ROBOTS_MAX_BYTES,
  SANAD_BOT_USER_AGENT,
} from './robots';
import { MAX_DOCUMENT_BYTES, normalizeHostname } from './types';

export const MAX_FETCH_REDIRECTS = 5;
export const TOTAL_FETCH_TIMEOUT_MS = 60_000;
export const PER_SITE_RATE_LIMIT_MS = 1_000;

export type AllowedDocumentMime =
  | 'application/pdf'
  | 'text/html'
  | 'text/plain';

export type DnsLookupAddress = {
  address: string;
  family: 4 | 6;
};

export type DnsLookupFn = (hostname: string) => Promise<DnsLookupAddress[]>;

export type TransportRequest = {
  url: URL;
  address: string;
  family: 4 | 6;
  headers: Record<string, string>;
  timeoutMs: number;
};

export type TransportResponse = {
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  stream: Readable;
  abort: () => void;
};

export type HttpTransportFn = (
  req: TransportRequest,
) => Promise<TransportResponse>;

export type SafeFetchOptions = {
  maxBytes?: number;
  timeoutMs?: number;
  maxRedirects?: number;
  siteRateLimitMs?: number;
  lookup?: DnsLookupFn;
  transport?: HttpTransportFn;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  bypassRobotsCache?: boolean;
};

export type SafeFetchDocumentResult = {
  data: Buffer;
  mime: AllowedDocumentMime;
  finalUrl: string;
  finalHost: string;
};

const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain']);

const BLOCKED_HOSTNAME_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.home.arpa',
];

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

// Per-host rate limiter: guarantees at least 1 request per second per site.
const hostRateQueues = new Map<string, Promise<void>>();
const hostLastRequestAt = new Map<string, number>();

export function resetSiteRateLimitForTests(): void {
  hostRateQueues.clear();
  hostLastRequestAt.clear();
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    timer.unref?.();
  });
}

async function waitForSiteSlot(
  host: string,
  intervalMs: number,
  now: () => number,
  sleep: (ms: number) => Promise<void>,
  deadline: number,
): Promise<void> {
  const key = normalizeHostname(host);
  const previous = hostRateQueues.get(key) ?? Promise.resolve();

  let releaseCurrent: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    releaseCurrent = resolve;
  });
  const chained = previous.then(() => current);
  hostRateQueues.set(key, chained);

  await previous;
  try {
    const last = hostLastRequestAt.get(key);
    if (last !== undefined) {
      const waitMs = last + intervalMs - now();
      if (waitMs > 0) {
        if (now() + waitMs > deadline) {
          throw new AppError('bad_request', 504, { detail: 'fetch_timeout' });
        }
        await sleep(waitMs);
      }
    }
    hostLastRequestAt.set(key, now());
  } finally {
    releaseCurrent();
    if (hostRateQueues.get(key) === chained) {
      hostRateQueues.delete(key);
    }
  }
}

function parseIpv4Octets(ip: string): [number, number, number, number] | null {
  const parts = ip.split('.');
  if (parts.length !== 4) {
    return null;
  }
  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return null;
    }
    if (part.length > 1 && part.startsWith('0')) {
      return null;
    }
    const n = Number.parseInt(part, 10);
    if (!Number.isInteger(n) || n < 0 || n > 255) {
      return null;
    }
    octets.push(n);
  }
  return [octets[0]!, octets[1]!, octets[2]!, octets[3]!];
}

export function isBlockedIpv4(ip: string): boolean {
  const octets = parseIpv4Octets(ip);
  if (!octets) {
    return true;
  }
  const [a, b, c] = octets;

  // 0.0.0.0/8 ("this network" / unspecified)
  if (a === 0) return true;
  // 10.0.0.0/8 (RFC 1918 private)
  if (a === 10) return true;
  // 100.64.0.0/10 (RFC 6598 carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true;
  // 127.0.0.0/8 (loopback)
  if (a === 127) return true;
  // 169.254.0.0/16 (link-local / cloud metadata)
  if (a === 169 && b === 254) return true;
  // 172.16.0.0/12 (RFC 1918 private)
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.0.0.0/24 (IETF protocol assignments)
  if (a === 192 && b === 0 && c === 0) return true;
  // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 0 && c === 2) return true;
  // 192.88.99.0/24 (deprecated 6to4 relay)
  if (a === 192 && b === 88 && c === 99) return true;
  // 192.168.0.0/16 (RFC 1918 private)
  if (a === 192 && b === 168) return true;
  // 198.18.0.0/15 (benchmarking)
  if (a === 198 && (b === 18 || b === 19)) return true;
  // 198.51.100.0/24 (TEST-NET-2)
  if (a === 198 && b === 51 && c === 100) return true;
  // 203.0.113.0/24 (TEST-NET-3)
  if (a === 203 && b === 0 && c === 113) return true;
  // 224.0.0.0/4 (multicast) and 240.0.0.0/4 (reserved / broadcast)
  if (a >= 224) return true;

  return false;
}

function parseIpv6Groups(rawIp: string): number[] | null {
  let ip = rawIp.trim();
  if (ip.startsWith('[') && ip.endsWith(']')) {
    ip = ip.slice(1, -1);
  }
  const zoneIdx = ip.indexOf('%');
  if (zoneIdx >= 0) {
    ip = ip.slice(0, zoneIdx);
  }
  if (ip.length === 0) {
    return null;
  }

  // Handle embedded IPv4 tail such as ::ffff:127.0.0.1
  const lastColon = ip.lastIndexOf(':');
  if (lastColon >= 0 && ip.slice(lastColon + 1).includes('.')) {
    const ipv4Part = ip.slice(lastColon + 1);
    const octets = parseIpv4Octets(ipv4Part);
    if (!octets) {
      return null;
    }
    const hi = ((octets[0] << 8) | octets[1]).toString(16);
    const lo = ((octets[2] << 8) | octets[3]).toString(16);
    ip = `${ip.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const doubleColonParts = ip.split('::');
  if (doubleColonParts.length > 2) {
    return null;
  }

  const parseSegment = (segment: string): number[] | null => {
    if (segment.length === 0) {
      return [];
    }
    const items = segment.split(':');
    const values: number[] = [];
    for (const item of items) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(item)) {
        return null;
      }
      values.push(Number.parseInt(item, 16));
    }
    return values;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseSegment(doubleColonParts[0] ?? '');
    return groups && groups.length === 8 ? groups : null;
  }

  const left = parseSegment(doubleColonParts[0] ?? '');
  const right = parseSegment(doubleColonParts[1] ?? '');
  if (!left || !right) {
    return null;
  }

  const missing = 8 - (left.length + right.length);
  if (missing < 1) {
    return null;
  }

  return [...left, ...new Array<number>(missing).fill(0), ...right];
}

function groupsToIpv4String(hi: number, lo: number): string {
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isBlockedIpv6(ip: string): boolean {
  const g = parseIpv6Groups(ip);
  if (!g || g.length !== 8) {
    return true;
  }

  const [g0, g1, g2, g3, g4, g5, g6, g7] = g as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];

  // ::/128 (unspecified) and ::1/128 (loopback)
  if (
    g0 === 0 &&
    g1 === 0 &&
    g2 === 0 &&
    g3 === 0 &&
    g4 === 0 &&
    g5 === 0 &&
    g6 === 0 &&
    (g7 === 0 || g7 === 1)
  ) {
    return true;
  }

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  if (
    g0 === 0 &&
    g1 === 0 &&
    g2 === 0 &&
    g3 === 0 &&
    g4 === 0 &&
    g5 === 0xffff
  ) {
    return isBlockedIpv4(groupsToIpv4String(g6, g7));
  }

  // ::ffff:0:0:0/96 (IPv4-translated)
  if (
    g0 === 0 &&
    g1 === 0 &&
    g2 === 0 &&
    g3 === 0 &&
    g4 === 0xffff &&
    g5 === 0
  ) {
    return true;
  }

  // IPv4-compatible IPv6 ::a.b.c.d
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return true;
  }

  // 64:ff9b::/96 and 64:ff9b:1::/48 (NAT64)
  if (g0 === 0x0064 && g1 === 0xff9b) {
    return true;
  }

  // 100::/64 (discard-only)
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) {
    return true;
  }

  // fc00::/7 (unique local / private)
  if ((g0 & 0xfe00) === 0xfc00) {
    return true;
  }

  // fe80::/10 (link-local) and fec0::/10 (deprecated site-local)
  if ((g0 & 0xffc0) === 0xfe80 || (g0 & 0xffc0) === 0xfec0) {
    return true;
  }

  // ff00::/8 (multicast)
  if ((g0 & 0xff00) === 0xff00) {
    return true;
  }

  // 2001:db8::/32 (documentation)
  if (g0 === 0x2001 && g1 === 0x0db8) {
    return true;
  }

  // 2001::/32 (Teredo), 2001:2::/48 (benchmarking), 2001:10::/28, 2001:20::/28
  if (
    g0 === 0x2001 &&
    (g1 === 0 ||
      (g1 === 2 && g2 === 0) ||
      (g1 & 0xfff0) === 0x0010 ||
      (g1 & 0xfff0) === 0x0020)
  ) {
    return true;
  }

  // 2002::/16 (6to4 — inspect embedded IPv4)
  if (g0 === 0x2002) {
    return isBlockedIpv4(groupsToIpv4String(g1, g2));
  }

  // Only allow IANA Global Unicast 2000::/3; refuse all other reserved blocks.
  if ((g0 & 0xe000) !== 0x2000) {
    return true;
  }

  return false;
}

export function isBlockedIp(ip: string): boolean {
  const cleaned = ip.trim().replace(/^\[|\]$/g, '');
  const zoneStripped = cleaned.includes('%')
    ? cleaned.slice(0, cleaned.indexOf('%'))
    : cleaned;
  const family = net.isIP(zoneStripped);
  if (family === 4) {
    return isBlockedIpv4(zoneStripped);
  }
  if (family === 6) {
    return isBlockedIpv6(zoneStripped);
  }
  return true;
}

function unbracketHostname(hostname: string): string {
  const trimmed = hostname.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function isNumericIpv4Label(label: string): boolean {
  return /^\d+$/.test(label) || /^0x[0-9a-f]*$/i.test(label);
}

function hasNumericOrAmbiguousHostLiteral(rawUrl: string): boolean {
  const match = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/([^/?#]+)/.exec(rawUrl);
  if (!match?.[1]) {
    return false;
  }
  let authority = match[1];
  const atIndex = authority.lastIndexOf('@');
  if (atIndex >= 0) {
    authority = authority.slice(atIndex + 1);
  }
  if (authority.startsWith('[')) {
    return false;
  }
  const colonIndex = authority.indexOf(':');
  const hostOnly = (colonIndex >= 0 ? authority.slice(0, colonIndex) : authority)
    .trim()
    .toLowerCase()
    .replace(/\.+$/, '');

  if (hostOnly.length === 0) {
    return false;
  }

  const parts = hostOnly.split('.');
  // Only treat the host as a numeric IP literal when every label is numeric
  // (decimal/octal digits or 0x-prefixed hex). Ordinary domain names made of
  // hex letters such as abb.de or cafe.de are allowed.
  if (!parts.every((part) => isNumericIpv4Label(part))) {
    return false;
  }

  // Refuse single-integer (2130706433, 0x7f000001), shorthand dotted (127.1),
  // hex dotted (0x7f.0.0.1), and octal dotted (0177.0.0.1) forms.
  // Plain 4-octet decimal IPv4 addresses proceed to isBlockedIp().
  if (parts.length !== 4) {
    return true;
  }
  return parts.some(
    (part) =>
      part.startsWith('0x') ||
      (part.length > 1 && part.startsWith('0')),
  );
}

export function validateDocumentUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || /[\x00-\x1f\x7f\s]/.test(trimmed)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_url' });
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError('bad_request', 400, { detail: 'invalid_url' });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError('bad_request', 400, { detail: 'invalid_url' });
  }

  if (parsed.username.length > 0 || parsed.password.length > 0) {
    throw new AppError('bad_request', 400, { detail: 'invalid_url' });
  }

  if (parsed.port.length > 0) {
    const allowedPort =
      (parsed.protocol === 'http:' && parsed.port === '80') ||
      (parsed.protocol === 'https:' && parsed.port === '443');
    if (!allowedPort) {
      throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
    }
  }

  if (hasNumericOrAmbiguousHostLiteral(trimmed)) {
    throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
  }

  const host = normalizeHostname(unbracketHostname(parsed.hostname));
  if (host.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'invalid_url' });
  }

  if (
    BLOCKED_HOSTNAMES.has(host) ||
    BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
  }

  if (net.isIP(host) !== 0 && isBlockedIp(host)) {
    throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
  }

  return parsed;
}

async function defaultLookup(hostname: string): Promise<DnsLookupAddress[]> {
  const records = await dns.promises.lookup(hostname, {
    all: true,
    verbatim: true,
  });
  return records
    .filter((entry) => entry.family === 4 || entry.family === 6)
    .map((entry) => ({
      address: entry.address,
      family: entry.family as 4 | 6,
    }));
}

async function resolveAndValidateAddress(
  url: URL,
  lookupFn: DnsLookupFn,
): Promise<DnsLookupAddress> {
  const cleanHost = normalizeHostname(unbracketHostname(url.hostname));
  const ipKind = net.isIP(cleanHost);

  if (ipKind === 4 || ipKind === 6) {
    if (isBlockedIp(cleanHost)) {
      throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
    }
    return { address: cleanHost, family: ipKind };
  }

  let resolved: DnsLookupAddress[];
  try {
    resolved = await lookupFn(cleanHost);
  } catch {
    throw new AppError('bad_request', 400, { detail: 'fetch_failed' });
  }

  if (resolved.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'fetch_failed' });
  }

  // Refuse if ANY resolved record points into a private/reserved range.
  for (const record of resolved) {
    if (isBlockedIp(record.address)) {
      throw new AppError('bad_request', 400, { detail: 'ssrf_blocked' });
    }
  }

  return resolved[0]!;
}

function createPinnedLookup(address: string, family: 4 | 6) {
  return (
    _hostname: string,
    options:
      | dns.LookupOptions
      | ((
          err: NodeJS.ErrnoException | null,
          address: string | dns.LookupAddress[],
          family?: number,
        ) => void),
    callback?: (
      err: NodeJS.ErrnoException | null,
      address: string | dns.LookupAddress[],
      family?: number,
    ) => void,
  ): void => {
    const cb = typeof options === 'function' ? options : callback;
    const wantAll =
      typeof options === 'object' && options !== null && options.all === true;
    if (!cb) {
      return;
    }
    if (wantAll) {
      cb(null, [{ address, family }]);
    } else {
      cb(null, address, family);
    }
  };
}

export function defaultHttpTransport(
  request: TransportRequest,
): Promise<TransportResponse> {
  return new Promise<TransportResponse>((resolve, reject) => {
    const isHttps = request.url.protocol === 'https:';
    const port =
      request.url.port.length > 0
        ? Number.parseInt(request.url.port, 10)
        : isHttps
          ? 443
          : 80;
    const pinnedLookup = createPinnedLookup(request.address, request.family);

    let settled = false;
    let headerTimer: ReturnType<typeof setTimeout> | null = null;

    const clearHeaderTimer = () => {
      if (headerTimer !== null) {
        clearTimeout(headerTimer);
        headerTimer = null;
      }
    };

    const settleResolve = (response: TransportResponse) => {
      if (settled) {
        response.abort();
        return;
      }
      settled = true;
      clearHeaderTimer();
      resolve(response);
    };

    const settleReject = (error: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      clearHeaderTimer();
      reject(error);
    };

    const commonOptions: http.RequestOptions = {
      protocol: request.url.protocol,
      hostname: unbracketHostname(request.url.hostname),
      port,
      path: `${request.url.pathname || '/'}${request.url.search}`,
      method: 'GET',
      headers: {
        ...request.headers,
        Host: request.url.host,
      },
      lookup: pinnedLookup as http.RequestOptions['lookup'],
      timeout: request.timeoutMs,
    };

    const onResponse = (res: http.IncomingMessage) => {
      settleResolve({
        statusCode: res.statusCode ?? 0,
        headers: res.headers,
        stream: res,
        abort: () => {
          req.destroy();
          res.destroy();
        },
      });
    };

    const req = isHttps
      ? https.request(
          {
            ...commonOptions,
            servername:
              net.isIP(unbracketHostname(request.url.hostname)) === 0
                ? unbracketHostname(request.url.hostname)
                : undefined,
            rejectUnauthorized: true,
          },
          onResponse,
        )
      : http.request(commonOptions, onResponse);

    // Hard wall-clock deadline until response headers arrive. Node's socket
    // timeout is an idle timer that resets whenever any byte arrives, so a
    // slow-header server would otherwise hold a job slot past the 60 s limit.
    const hardTimeoutMs = Math.max(1, Math.ceil(request.timeoutMs));
    headerTimer = setTimeout(() => {
      const timeoutError = new AppError('bad_request', 504, {
        detail: 'fetch_timeout',
      });
      req.destroy(timeoutError);
      settleReject(timeoutError);
    }, hardTimeoutMs);
    headerTimer.unref?.();

    req.on('timeout', () => {
      req.destroy(
        new AppError('bad_request', 504, { detail: 'fetch_timeout' }),
      );
    });

    req.on('error', (error) => {
      if (isAppError(error)) {
        settleReject(error);
      } else {
        settleReject(
          new AppError('bad_request', 400, { detail: 'fetch_failed' }),
        );
      }
    });

    req.on('close', () => {
      clearHeaderTimer();
    });

    req.end();
  });
}

function readHeader(
  headers: Record<string, string | string[] | undefined>,
  name: string,
): string | null {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower) {
      if (Array.isArray(value)) {
        return value[0] ?? null;
      }
      return typeof value === 'string' ? value : null;
    }
  }
  return null;
}

async function readBoundedStream(
  response: TransportResponse,
  maxBytes: number,
  deadline: number,
  now: () => number,
): Promise<Buffer> {
  const contentLengthRaw = readHeader(response.headers, 'content-length');
  if (contentLengthRaw !== null) {
    const parsedLength = Number.parseInt(contentLengthRaw.trim(), 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      response.abort();
      throw new AppError('too_large', 413, {
        detail: 'document_too_large',
        maxBytes,
      });
    }
  }

  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    const finishError = (error: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      response.abort();
      reject(error);
    };

    const remainingMs = Math.max(1, deadline - now());
    const timer = setTimeout(() => {
      finishError(new AppError('bad_request', 504, { detail: 'fetch_timeout' }));
    }, remainingMs);
    timer.unref?.();

    response.stream.on('data', (chunk: Buffer | Uint8Array | string) => {
      if (settled) {
        return;
      }
      if (now() > deadline) {
        finishError(
          new AppError('bad_request', 504, { detail: 'fetch_timeout' }),
        );
        return;
      }
      const buf = Buffer.isBuffer(chunk)
        ? chunk
        : typeof chunk === 'string'
          ? Buffer.from(chunk, 'utf8')
          : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > maxBytes) {
        finishError(
          new AppError('too_large', 413, {
            detail: 'document_too_large',
            maxBytes,
          }),
        );
        return;
      }
      chunks.push(buf);
    });

    response.stream.on('end', () => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve(Buffer.concat(chunks, totalBytes));
    });

    response.stream.on('error', (error) => {
      finishError(
        isAppError(error)
          ? error
          : new AppError('bad_request', 400, { detail: 'fetch_failed' }),
      );
    });
  });
}

function startsWithBytes(
  buf: Buffer,
  expected: readonly number[],
): boolean {
  if (buf.byteLength < expected.length) {
    return false;
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (buf[i] !== expected[i]) {
      return false;
    }
  }
  return true;
}

function hasBinarySignature(buf: Buffer): boolean {
  return (
    startsWithBytes(buf, [0x25, 0x50, 0x44, 0x46, 0x2d]) || // %PDF-
    startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47]) || // PNG
    startsWithBytes(buf, [0xff, 0xd8, 0xff]) || // JPEG
    startsWithBytes(buf, [0x47, 0x49, 0x46, 0x38]) || // GIF
    startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]) || // ZIP
    startsWithBytes(buf, [0x1f, 0x8b]) || // GZIP
    startsWithBytes(buf, [0x7f, 0x45, 0x4c, 0x46]) || // ELF
    startsWithBytes(buf, [0x4d, 0x5a]) // PE/MZ
  );
}

function looksLikeText(buf: Buffer): boolean {
  if (buf.byteLength === 0) {
    return false;
  }
  if (hasBinarySignature(buf)) {
    return false;
  }
  const sampleLen = Math.min(buf.byteLength, 4_096);
  let suspiciousControls = 0;
  for (let i = 0; i < sampleLen; i += 1) {
    const byte = buf[i] ?? 0;
    if (byte === 0) {
      return false;
    }
    if (byte < 0x09 || (byte > 0x0d && byte < 0x20)) {
      suspiciousControls += 1;
    }
  }
  return suspiciousControls / sampleLen < 0.05;
}

export function verifyAllowedDocumentContent(
  contentTypeHeader: string | null,
  buffer: Buffer,
): AllowedDocumentMime {
  const declared = (contentTypeHeader ?? '')
    .split(';')[0]
    ?.trim()
    .toLowerCase();

  if (declared === 'application/pdf' || declared === 'application/x-pdf') {
    if (startsWithBytes(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return 'application/pdf';
    }
    throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
  }

  if (declared === 'text/html' || declared === 'application/xhtml+xml') {
    if (looksLikeText(buffer)) {
      return 'text/html';
    }
    throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
  }

  if (declared === 'text/plain') {
    if (looksLikeText(buffer)) {
      return 'text/plain';
    }
    throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
  }

  throw new AppError('unsupported_type', 415, { detail: 'unsupported_type' });
}

async function awaitTransportWithinDeadline(
  transportPromise: Promise<TransportResponse>,
  remainingMs: number,
): Promise<TransportResponse> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let timedOut = false;

  const guardedTransport = transportPromise.then(
    (res) => {
      if (timedOut) {
        res.abort();
      }
      return res;
    },
    (err: unknown) => {
      if (timedOut) {
        // Swallow late errors after the deadline already rejected the race.
        return new Promise<TransportResponse>(() => {});
      }
      throw err;
    },
  );

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      reject(new AppError('bad_request', 504, { detail: 'fetch_timeout' }));
    }, Math.max(1, Math.ceil(remainingMs)));
    timer.unref?.();
  });

  try {
    return await Promise.race([guardedTransport, timeoutPromise]);
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}

async function fetchSingleWithRedirects(
  initialUrl: URL,
  opts: {
    maxBytes: number;
    maxRedirects: number;
    deadline: number;
    siteRateLimitMs: number;
    acceptHeader: string;
    checkRobots: boolean;
    lookup: DnsLookupFn;
    transport: HttpTransportFn;
    sleep: (ms: number) => Promise<void>;
    now: () => number;
    bypassRobotsCache: boolean;
  },
): Promise<{
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  body: Buffer;
  finalUrl: URL;
}> {
  let currentUrl = validateDocumentUrl(initialUrl.toString());

  for (let hop = 0; hop <= opts.maxRedirects; hop += 1) {
    const remainingMs = opts.deadline - opts.now();
    if (remainingMs <= 0) {
      throw new AppError('bad_request', 504, { detail: 'fetch_timeout' });
    }

    const resolved = await resolveAndValidateAddress(currentUrl, opts.lookup);

    if (opts.checkRobots) {
      await assertRobotsAllowed(
        currentUrl,
        async (robotsUrl) => {
          const robotsRes = await fetchSingleWithRedirects(robotsUrl, {
            ...opts,
            maxBytes: ROBOTS_MAX_BYTES,
            acceptHeader: 'text/plain, */*;q=0.5',
            checkRobots: false,
          });
          return {
            status: robotsRes.statusCode,
            body: robotsRes.body.toString('utf8'),
          };
        },
        { now: opts.now, bypassCache: opts.bypassRobotsCache },
      );
    }

    await waitForSiteSlot(
      currentUrl.hostname,
      opts.siteRateLimitMs,
      opts.now,
      opts.sleep,
      opts.deadline,
    );

    const requestTimeout = opts.deadline - opts.now();
    if (requestTimeout <= 0) {
      throw new AppError('bad_request', 504, { detail: 'fetch_timeout' });
    }
    const response = await awaitTransportWithinDeadline(
      opts.transport({
        url: currentUrl,
        address: resolved.address,
        family: resolved.family,
        headers: {
          'User-Agent': SANAD_BOT_USER_AGENT,
          Accept: opts.acceptHeader,
          'Accept-Encoding': 'identity',
        },
        timeoutMs: requestTimeout,
      }),
      requestTimeout,
    );

    if (REDIRECT_STATUSES.has(response.statusCode)) {
      response.abort();
      const location = readHeader(response.headers, 'location');
      if (!location) {
        throw new AppError('bad_request', 400, { detail: 'fetch_failed' });
      }
      if (hop >= opts.maxRedirects) {
        throw new AppError('bad_request', 400, {
          detail: 'too_many_redirects',
        });
      }
      let nextUrl: URL;
      try {
        nextUrl = new URL(location, currentUrl);
      } catch {
        throw new AppError('bad_request', 400, { detail: 'invalid_url' });
      }
      currentUrl = validateDocumentUrl(nextUrl.toString());
      continue;
    }

    const body = await readBoundedStream(
      response,
      opts.maxBytes,
      opts.deadline,
      opts.now,
    );

    return {
      statusCode: response.statusCode,
      headers: response.headers,
      body,
      finalUrl: currentUrl,
    };
  }

  throw new AppError('bad_request', 400, { detail: 'too_many_redirects' });
}

export async function safeFetchDocument(
  rawUrl: string,
  options: SafeFetchOptions = {},
): Promise<SafeFetchDocumentResult> {
  const initialUrl = validateDocumentUrl(rawUrl);
  const now = options.now ?? Date.now;
  const timeoutMs = options.timeoutMs ?? TOTAL_FETCH_TIMEOUT_MS;
  const deadline = now() + timeoutMs;

  const result = await fetchSingleWithRedirects(initialUrl, {
    maxBytes: options.maxBytes ?? MAX_DOCUMENT_BYTES,
    maxRedirects: options.maxRedirects ?? MAX_FETCH_REDIRECTS,
    deadline,
    siteRateLimitMs: options.siteRateLimitMs ?? PER_SITE_RATE_LIMIT_MS,
    acceptHeader: 'application/pdf, text/html, text/plain;q=0.9',
    checkRobots: true,
    lookup: options.lookup ?? defaultLookup,
    transport: options.transport ?? defaultHttpTransport,
    sleep: options.sleep ?? defaultSleep,
    now,
    bypassRobotsCache: options.bypassRobotsCache ?? false,
  });

  if (
    result.statusCode === 401 ||
    result.statusCode === 402 ||
    result.statusCode === 403
  ) {
    throw new AppError('forbidden', 403, {
      detail: 'source_access_denied',
      status: result.statusCode,
    });
  }

  if (result.statusCode < 200 || result.statusCode >= 300) {
    throw new AppError('bad_request', 400, {
      detail: 'fetch_failed',
      status: result.statusCode,
    });
  }

  const contentType = readHeader(result.headers, 'content-type');
  const mime = verifyAllowedDocumentContent(contentType, result.body);

  return {
    data: result.body,
    mime,
    finalUrl: result.finalUrl.toString(),
    finalHost: normalizeHostname(unbracketHostname(result.finalUrl.hostname)),
  };
}

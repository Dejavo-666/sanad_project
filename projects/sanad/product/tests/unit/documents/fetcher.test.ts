import net from 'node:net';
import { PassThrough, Readable } from 'node:stream';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  defaultHttpTransport,
  isBlockedIp,
  resetSiteRateLimitForTests,
  safeFetchDocument,
  validateDocumentUrl,
  type DnsLookupFn,
  type HttpTransportFn,
  type TransportResponse,
} from '@/modules/documents/fetcher';
import {
  clearRobotsCacheForTests,
  isPathAllowedByRobots,
  parseRobotsTxt,
  SANAD_BOT_USER_AGENT,
} from '@/modules/documents/robots';
import { buildTextPdf } from '../../fixtures/pdf';

function makeStaticResponse(
  statusCode: number,
  headers: Record<string, string>,
  body: Buffer | string,
): TransportResponse {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const stream = Readable.from([buf]);
  return {
    statusCode,
    headers,
    stream,
    abort: () => {
      stream.destroy();
    },
  };
}

const publicLookup: DnsLookupFn = async () => [
  { address: '93.184.216.34', family: 4 },
];

describe('document fetcher SSRF, robots.txt, streaming limits, and rate limits', () => {
  beforeEach(() => {
    clearRobotsCacheForTests();
    resetSiteRateLimitForTests();
  });

  it('refuses loopback, private, link-local, IPv6, IPv4-mapped IPv6, and decimal IP addresses', async () => {
    const blockedUrls = [
      'http://127.0.0.1/manual.pdf',
      'http://localhost/manual.pdf',
      'http://[::1]/manual.pdf',
      'http://169.254.169.254/latest/meta-data/',
      'http://10.0.0.1/manual.pdf',
      'http://[::ffff:127.0.0.1]/manual.pdf',
      'http://2130706433/manual.pdf', // decimal 127.0.0.1
      'http://0x7f000001/manual.pdf',
      'http://192.168.1.5/manual.pdf',
      'http://172.16.0.10/manual.pdf',
      'http://100.64.0.1/manual.pdf', // CGNAT
      'http://[fc00::1]/manual.pdf',
      'http://[fe80::1]/manual.pdf',
      'http://[ff02::1]/manual.pdf',
      'http://224.0.0.1/manual.pdf', // multicast
      'https://example.com:8443/manual.pdf', // non-443 port
      'http://example.com:8080/manual.pdf', // non-80 port
      'https://user:pass@example.com/manual.pdf', // credentials
      'file:///etc/passwd',
      'ftp://example.com/manual.pdf',
    ];

    for (const url of blockedUrls) {
      expect(
        () => validateDocumentUrl(url),
        `Expected ${url} to be refused`,
      ).toThrow();
      await expect(
        safeFetchDocument(url, { lookup: publicLookup }),
      ).rejects.toMatchObject({ status: 400 });
    }

    expect(isBlockedIp('93.184.216.34')).toBe(false);
    expect(isBlockedIp('2606:2800:220:1:248:1893:25c8:1946')).toBe(false);
    expect(isBlockedIp('::ffff:127.0.0.1')).toBe(true);
    expect(isBlockedIp('::ffff:10.0.0.1')).toBe(true);
    expect(isBlockedIp('169.254.169.254')).toBe(true);
  });

  it('refuses a hostname whose DNS resolves to a private address', async () => {
    const privateDns: DnsLookupFn = async () => [
      { address: '93.184.216.34', family: 4 },
      { address: '10.0.0.5', family: 4 },
    ];

    await expect(
      safeFetchDocument('https://rebind.example.com/manual.pdf', {
        lookup: privateDns,
        sleep: async () => {},
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'ssrf_blocked' },
    });
  });

  it('refuses a redirect to a private address (both literal and DNS-resolved)', async () => {
    const literalRedirectTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      return makeStaticResponse(
        302,
        { location: 'http://127.0.0.1/secret.pdf' },
        '',
      );
    };

    await expect(
      safeFetchDocument('https://public.example.com/start.pdf', {
        lookup: publicLookup,
        transport: literalRedirectTransport,
        sleep: async () => {},
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'ssrf_blocked' },
    });

    const dnsRedirectTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      if (req.url.hostname === 'public.example.com') {
        return makeStaticResponse(
          302,
          { location: 'https://internal-hop.example.com/manual.pdf' },
          '',
        );
      }
      return makeStaticResponse(200, { 'content-type': 'text/plain' }, 'ok');
    };

    const mixedLookup: DnsLookupFn = async (hostname) => {
      if (hostname === 'internal-hop.example.com') {
        return [{ address: '169.254.169.254', family: 4 }];
      }
      return [{ address: '93.184.216.34', family: 4 }];
    };

    await expect(
      safeFetchDocument('https://public.example.com/start.pdf', {
        lookup: mixedLookup,
        transport: dnsRedirectTransport,
        sleep: async () => {},
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'ssrf_blocked' },
    });
  });

  it('enforces the 5-redirect maximum', async () => {
    let hop = 0;
    const loopTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      hop += 1;
      return makeStaticResponse(
        302,
        { location: `https://public.example.com/hop-${hop}` },
        '',
      );
    };

    await expect(
      safeFetchDocument('https://public.example.com/hop-0', {
        lookup: publicLookup,
        transport: loopTransport,
        sleep: async () => {},
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'too_many_redirects' },
    });
  });

  it('respects robots.txt bans for SanadBot and wildcard * and sends honest User-Agent', async () => {
    const parsedWildcard = parseRobotsTxt(`
      User-agent: *
      Disallow: /manuals/private/
      Allow: /manuals/private/public.pdf
    `);
    expect(isPathAllowedByRobots(parsedWildcard, '/manuals/private/secret.pdf')).toBe(false);
    expect(isPathAllowedByRobots(parsedWildcard, '/manuals/private/public.pdf')).toBe(true);

    const parsedSpecific = parseRobotsTxt(`
      User-agent: *
      Allow: /

      User-agent: SanadBot
      Disallow: /restricted
    `);
    expect(isPathAllowedByRobots(parsedSpecific, '/restricted/doc.pdf')).toBe(false);
    expect(isPathAllowedByRobots(parsedSpecific, '/open/doc.pdf')).toBe(true);

    const seenUserAgents: string[] = [];
    const seenPaths: string[] = [];

    const transport: HttpTransportFn = async (req) => {
      seenUserAgents.push(req.headers['User-Agent'] ?? '');
      seenPaths.push(req.url.pathname);
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(
          200,
          { 'content-type': 'text/plain' },
          'User-agent: *\nDisallow: /docs/\n',
        );
      }
      return makeStaticResponse(
        200,
        { 'content-type': 'application/pdf' },
        buildTextPdf(['Should never be fetched']),
      );
    };

    await expect(
      safeFetchDocument('https://www.bosch-home.com/docs/manual.pdf', {
        lookup: publicLookup,
        transport,
        sleep: async () => {},
        bypassRobotsCache: true,
      }),
    ).rejects.toMatchObject({
      code: 'forbidden',
      status: 403,
      details: { detail: 'robots_disallowed' },
    });

    expect(seenPaths).toEqual(['/robots.txt']);
    expect(seenUserAgents).toEqual([SANAD_BOT_USER_AGENT]);
  });

  it('refuses 401, 402, and 403 without workaround', async () => {
    for (const status of [401, 402, 403]) {
      const transport: HttpTransportFn = async (req) => {
        if (req.url.pathname === '/robots.txt') {
          return makeStaticResponse(404, {}, '');
        }
        return makeStaticResponse(status, { 'content-type': 'text/html' }, 'Denied');
      };

      await expect(
        safeFetchDocument(`https://site-${status}.example.com/manual.pdf`, {
          lookup: publicLookup,
          transport,
          sleep: async () => {},
          bypassRobotsCache: true,
        }),
      ).rejects.toMatchObject({
        code: 'forbidden',
        status: 403,
        details: { detail: 'source_access_denied', status },
      });
    }
  });

  it('cuts off an endless response stream when it exceeds the byte limit', async () => {
    let aborted = false;

    const endlessTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      const stream = new PassThrough();
      let pushed = 0;
      const chunk = Buffer.alloc(16 * 1024, 0x41);
      // Start with %PDF- so content sniffing is not the reason it fails.
      chunk.write('%PDF-1.4\n', 0, 'ascii');

      const timer = setInterval(() => {
        if (aborted || stream.destroyed) {
          clearInterval(timer);
          return;
        }
        pushed += chunk.byteLength;
        stream.write(chunk);
        if (pushed > 10 * 1024 * 1024) {
          clearInterval(timer);
        }
      }, 1);
      timer.unref?.();

      return {
        statusCode: 200,
        headers: { 'content-type': 'application/pdf' },
        stream,
        abort: () => {
          aborted = true;
          clearInterval(timer);
          stream.destroy();
        },
      };
    };

    await expect(
      safeFetchDocument('https://stream.example.com/endless.pdf', {
        lookup: publicLookup,
        transport: endlessTransport,
        maxBytes: 64 * 1024,
        sleep: async () => {},
        bypassRobotsCache: true,
      }),
    ).rejects.toMatchObject({
      code: 'too_large',
      status: 413,
      details: { detail: 'document_too_large' },
    });

    expect(aborted).toBe(true);
  });

  it('rejects mismatched content-type and first bytes and accepts valid PDF/HTML/text', async () => {
    const htmlDisguisedAsPdf: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      return makeStaticResponse(
        200,
        { 'content-type': 'application/pdf' },
        '<html><body>Not a PDF</body></html>',
      );
    };

    await expect(
      safeFetchDocument('https://files.example.com/fake.pdf', {
        lookup: publicLookup,
        transport: htmlDisguisedAsPdf,
        sleep: async () => {},
        bypassRobotsCache: true,
      }),
    ).rejects.toMatchObject({ code: 'unsupported_type', status: 415 });

    const validPdfBytes = buildTextPdf(['Valid Bosch Manual Page 1']);
    const validTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      return makeStaticResponse(
        200,
        { 'content-type': 'application/pdf; charset=binary' },
        validPdfBytes,
      );
    };

    const result = await safeFetchDocument(
      'https://www.bosch-home.com/manual.pdf',
      {
        lookup: publicLookup,
        transport: validTransport,
        sleep: async () => {},
        bypassRobotsCache: true,
      },
    );

    expect(result.mime).toBe('application/pdf');
    expect(result.finalHost).toBe('www.bosch-home.com');
    expect(result.data.equals(validPdfBytes)).toBe(true);
  });

  it('enforces one request per second per site', async () => {
    let clock = 10_000;
    const sleeps: number[] = [];

    const transport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      return makeStaticResponse(
        200,
        { 'content-type': 'text/plain' },
        'Manual plain text content with enough details to read.',
      );
    };

    await safeFetchDocument('https://rate.example.com/a.txt', {
      lookup: publicLookup,
      transport,
      now: () => clock,
      sleep: async (ms) => {
        sleeps.push(ms);
        clock += ms;
      },
      bypassRobotsCache: true,
    });

    // robots.txt + a.txt hit the same host: second call must wait 1,000 ms.
    expect(sleeps).toContain(1_000);
  });

  it('allows ordinary domain names made of hex letters like abb.de and cafe.de while refusing numeric forms', async () => {
    for (const allowedUrl of [
      'https://abb.de/manual.pdf',
      'https://cafe.de/docs/guide.pdf',
      'https://bad.be/specs.html',
    ]) {
      const parsed = validateDocumentUrl(allowedUrl);
      expect(parsed.href).toBe(allowedUrl);
    }

    const pdfBytes = buildTextPdf(['ABB Drive Manual Page 1']);
    const transport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      return makeStaticResponse(
        200,
        { 'content-type': 'application/pdf' },
        pdfBytes,
      );
    };

    const fetched = await safeFetchDocument('https://abb.de/manual.pdf', {
      lookup: publicLookup,
      transport,
      sleep: async () => {},
      bypassRobotsCache: true,
    });
    expect(fetched.finalHost).toBe('abb.de');
    expect(fetched.mime).toBe('application/pdf');

    for (const numericUrl of [
      'http://2130706433/manual.pdf',
      'http://0x7f000001/manual.pdf',
      'http://0177.0.0.1/manual.pdf',
      'http://0x7f.0.0.1/manual.pdf',
      'http://127.1/manual.pdf',
    ]) {
      expect(
        () => validateDocumentUrl(numericUrl),
        `Expected numeric host ${numericUrl} to be refused`,
      ).toThrow();
    }
  });

  it('enforces the total deadline before response headers finish on a slow-header server', async () => {
    const sockets = new Set<net.Socket>();
    const server = net.createServer((socket) => {
      sockets.add(socket);
      socket.on('close', () => sockets.delete(socket));
      socket.write('HTTP/1.1 200 OK\r\n');
      let lineNum = 0;
      const drip = setInterval(() => {
        if (socket.destroyed || !socket.writable) {
          clearInterval(drip);
          return;
        }
        lineNum += 1;
        socket.write(`X-Slow-${lineNum}: ${lineNum}\r\n`);
      }, 20);
      drip.unref?.();
      socket.on('close', () => clearInterval(drip));
      socket.on('error', () => clearInterval(drip));
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 0;
    expect(port).toBeGreaterThan(0);

    try {
      const startedAt = Date.now();
      await expect(
        defaultHttpTransport({
          url: new URL(`http://127.0.0.1:${port}/slow-headers.pdf`),
          address: '127.0.0.1',
          family: 4,
          headers: { 'User-Agent': SANAD_BOT_USER_AGENT },
          timeoutMs: 120,
        }),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 504,
        details: { detail: 'fetch_timeout' },
      });
      const elapsedMs = Date.now() - startedAt;
      expect(elapsedMs).toBeLessThan(2_000);
    } finally {
      for (const socket of sockets) {
        socket.destroy();
      }
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('rejects with fetch_timeout when a transport never resolves before the deadline', async () => {
    let documentRequested = false;
    const hangingDocumentTransport: HttpTransportFn = async (req) => {
      if (req.url.pathname === '/robots.txt') {
        return makeStaticResponse(404, {}, '');
      }
      documentRequested = true;
      return new Promise<TransportResponse>(() => {});
    };

    await expect(
      safeFetchDocument('https://hang-doc.example.com/manual.pdf', {
        lookup: publicLookup,
        transport: hangingDocumentTransport,
        timeoutMs: 80,
        siteRateLimitMs: 0,
        sleep: async () => {},
        bypassRobotsCache: true,
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 504,
      details: { detail: 'fetch_timeout' },
    });
    expect(documentRequested).toBe(true);

    const hangingRobotsTransport: HttpTransportFn = async () =>
      new Promise<TransportResponse>(() => {});

    await expect(
      safeFetchDocument('https://hang-robots.example.com/manual.pdf', {
        lookup: publicLookup,
        transport: hangingRobotsTransport,
        timeoutMs: 80,
        siteRateLimitMs: 0,
        sleep: async () => {},
        bypassRobotsCache: true,
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 504,
      details: { detail: 'fetch_timeout' },
    });
  });
});

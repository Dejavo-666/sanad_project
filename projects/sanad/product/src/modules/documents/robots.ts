import 'server-only';
import { AppError } from '@/lib/errors';

export const SANAD_BOT_USER_AGENT = 'SanadBot/1.0 (personal document reader)';
export const SANAD_BOT_PRODUCT_TOKEN = 'sanadbot';

export const ROBOTS_MAX_BYTES = 512 * 1024;
export const ROBOTS_CACHE_TTL_MS = 15 * 60 * 1_000;

export type RobotsRule = {
  type: 'allow' | 'disallow';
  pattern: string;
};

export type RobotsGroup = {
  userAgents: string[];
  rules: RobotsRule[];
};

export type ParsedRobots = {
  groups: RobotsGroup[];
};

type CachedRobotsEntry = {
  parsed: ParsedRobots;
  disallowAll: boolean;
  expiresAt: number;
};

const robotsCache = new Map<string, CachedRobotsEntry>();

export function clearRobotsCacheForTests(): void {
  robotsCache.clear();
}

function normalizeUserAgentToken(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  const slashIdx = trimmed.indexOf('/');
  return slashIdx >= 0 ? trimmed.slice(0, slashIdx).trim() : trimmed;
}

export function parseRobotsTxt(content: string): ParsedRobots {
  const cleaned = content.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r\n|\r|\n/);

  const groups: RobotsGroup[] = [];
  let currentGroup: RobotsGroup | null = null;
  let seenRuleInGroup = false;

  for (const rawLine of lines) {
    const commentIndex = rawLine.indexOf('#');
    const line = (commentIndex >= 0 ? rawLine.slice(0, commentIndex) : rawLine).trim();
    if (line.length === 0) {
      continue;
    }

    const colonIndex = line.indexOf(':');
    if (colonIndex <= 0) {
      continue;
    }

    const field = line.slice(0, colonIndex).trim().toLowerCase();
    const value = line.slice(colonIndex + 1).trim();

    if (field === 'user-agent') {
      const token = normalizeUserAgentToken(value);
      if (token.length === 0) {
        continue;
      }
      if (!currentGroup || seenRuleInGroup) {
        currentGroup = { userAgents: [token], rules: [] };
        groups.push(currentGroup);
        seenRuleInGroup = false;
      } else {
        currentGroup.userAgents.push(token);
      }
      continue;
    }

    if (field === 'allow' || field === 'disallow') {
      if (!currentGroup) {
        continue;
      }
      seenRuleInGroup = true;
      // An empty Disallow directive means nothing is disallowed (RFC 9309).
      if (value.length === 0) {
        continue;
      }
      currentGroup.rules.push({
        type: field,
        pattern: value,
      });
    }
  }

  return { groups };
}

function escapeRegexChar(ch: string): string {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesRobotsPattern(pattern: string, pathWithQuery: string): boolean {
  const anchoredEnd = pattern.endsWith('$');
  const body = anchoredEnd ? pattern.slice(0, -1) : pattern;

  let regexSource = '^';
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i] ?? '';
    if (ch === '*') {
      regexSource += '.*';
    } else {
      regexSource += escapeRegexChar(ch);
    }
  }
  if (anchoredEnd) {
    regexSource += '$';
  }

  const regex = new RegExp(regexSource);
  return regex.test(pathWithQuery);
}

export function isPathAllowedByRobots(
  parsed: ParsedRobots,
  pathWithQuery: string,
  agentToken: string = SANAD_BOT_PRODUCT_TOKEN,
): boolean {
  const normalizedAgent = normalizeUserAgentToken(agentToken);
  const normalizedPath = pathWithQuery.startsWith('/')
    ? pathWithQuery
    : `/${pathWithQuery}`;

  // RFC 9309: if specific groups match our agent token, use only those;
  // otherwise fall back to wildcard (*) groups.
  const specificGroups = parsed.groups.filter((group) =>
    group.userAgents.includes(normalizedAgent),
  );
  const activeGroups =
    specificGroups.length > 0
      ? specificGroups
      : parsed.groups.filter((group) => group.userAgents.includes('*'));

  if (activeGroups.length === 0) {
    return true;
  }

  let bestRule: RobotsRule | null = null;
  let bestLength = -1;

  for (const group of activeGroups) {
    for (const rule of group.rules) {
      if (!matchesRobotsPattern(rule.pattern, normalizedPath)) {
        continue;
      }
      const len = rule.pattern.length;
      if (
        len > bestLength ||
        (len === bestLength &&
          rule.type === 'allow' &&
          bestRule?.type === 'disallow')
      ) {
        bestRule = rule;
        bestLength = len;
      }
    }
  }

  if (!bestRule) {
    return true;
  }

  return bestRule.type === 'allow';
}

export type RobotsFetchResult = {
  status: number;
  body: string;
};

export type RobotsCheckOptions = {
  now?: () => number;
  bypassCache?: boolean;
};

export async function assertRobotsAllowed(
  targetUrl: URL,
  fetchRobots: (robotsUrl: URL) => Promise<RobotsFetchResult>,
  opts: RobotsCheckOptions = {},
): Promise<void> {
  const now = opts.now ?? Date.now;
  const cacheKey = targetUrl.origin.toLowerCase();
  let entry = opts.bypassCache ? undefined : robotsCache.get(cacheKey);

  if (entry && entry.expiresAt <= now()) {
    robotsCache.delete(cacheKey);
    entry = undefined;
  }

  if (!entry) {
    const robotsUrl = new URL('/robots.txt', targetUrl.origin);
    const response = await fetchRobots(robotsUrl);

    if (
      response.status === 401 ||
      response.status === 402 ||
      response.status === 403
    ) {
      entry = {
        parsed: { groups: [] },
        disallowAll: true,
        expiresAt: now() + ROBOTS_CACHE_TTL_MS,
      };
    } else if (response.status >= 200 && response.status < 300) {
      entry = {
        parsed: parseRobotsTxt(response.body),
        disallowAll: false,
        expiresAt: now() + ROBOTS_CACHE_TTL_MS,
      };
    } else if (response.status === 404 || response.status === 410) {
      entry = {
        parsed: { groups: [] },
        disallowAll: false,
        expiresAt: now() + ROBOTS_CACHE_TTL_MS,
      };
    } else {
      throw new AppError('bad_request', 400, {
        detail: 'fetch_failed',
        status: response.status,
      });
    }

    if (!opts.bypassCache) {
      robotsCache.set(cacheKey, entry);
    }
  }

  if (entry.disallowAll) {
    throw new AppError('forbidden', 403, { detail: 'robots_disallowed' });
  }

  const pathWithQuery = `${targetUrl.pathname || '/'}${targetUrl.search}`;
  if (!isPathAllowedByRobots(entry.parsed, pathWithQuery)) {
    throw new AppError('forbidden', 403, { detail: 'robots_disallowed' });
  }
}

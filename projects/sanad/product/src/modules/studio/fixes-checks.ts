import 'server-only';
import { collectGuideTextFields, scanGuideClaims } from '@/modules/guides/checks';
import type { GuideContent } from '@/modules/guides/types';
import {
  extractEmails,
  extractLinks,
  extractPhones,
} from '@/modules/moderation/policy';
import { evaluateRules } from '@/modules/safety/service';
import { riskLevelRank, type RiskLevel } from '@/modules/safety/types';
import type { FixCheckIssue } from './fixes-admin-base';

function isEditablePath(path: string): boolean {
  if (
    path === 'overview.goal' ||
    path === 'overview.finalResult' ||
    path === 'overview.howItWorks' ||
    path === 'overview.experience' ||
    /^overview\.limitations\[\d+\]$/.test(path)
  ) {
    return true;
  }
  if (
    /^preparation\.(workspace|inspect|isolate|precautions|checkBefore|unsuitableIf)\[\d+\]$/.test(
      path,
    )
  ) {
    return true;
  }
  if (
    /^steps\[\d+\]\.(title|goal|observe|doneWhen)$/.test(path) ||
    /^steps\[\d+\]\.(instructions|mistakes|warnings)\[\d+\]$/.test(path) ||
    /^steps\[\d+\]\.problems\[\d+\]\.(sign|cause|action)$/.test(path)
  ) {
    return true;
  }
  if (
    /^troubleshooting\[\d+\]\.(problem|signs|replaceWhen|professionalWhen)$/.test(path) ||
    /^troubleshooting\[\d+\]\.(causes|diagnose|fix)\[\d+\]$/.test(path)
  ) {
    return true;
  }
  if (
    path === 'finalCheck.professionalInspection' ||
    /^finalCheck\.checklist\[\d+\]\.text$/.test(path) ||
    /^finalCheck\.(tests|expected|wrongSigns|maintenance)\[\d+\]$/.test(path)
  ) {
    return true;
  }
  return false;
}

function flatten(
  value: unknown,
  prefix: string,
  out: Map<string, string>,
): void {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    out.set(prefix, String(value));
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      flatten(item, prefix ? `${prefix}.${key}` : key, out);
    }
  }
}

export function diffFixContents(
  before: GuideContent,
  after: GuideContent,
): { changed: Array<{ path: string; before: string; after: string }>; same: boolean } {
  const left = new Map<string, string>();
  const right = new Map<string, string>();
  flatten(before, '', left);
  flatten(after, '', right);
  const keys = Array.from(new Set([...left.keys(), ...right.keys()])).sort();
  const changed: Array<{ path: string; before: string; after: string }> = [];
  for (const path of keys) {
    const a = left.get(path);
    const b = right.get(path);
    if (a !== b) changed.push({ path, before: a ?? '', after: b ?? '' });
  }
  return { changed, same: changed.length === 0 };
}

function linkHost(value: string): string | null {
  const trimmed = value.trim();
  const candidate = /^www\./i.test(trimmed)
    ? `https://${trimmed}`
    : /^[a-z][a-z0-9+.-]*:/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
  try {
    return new URL(candidate).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

function isAllowedLink(value: string, allowedDomains: readonly string[]): boolean {
  const host = linkHost(value);
  if (!host) return false;
  return allowedDomains.some((domain) => {
    const normalized = domain.trim().toLowerCase().replace(/^www\./, '');
    return (
      normalized.length > 0 &&
      (host === normalized || host.endsWith(`.${normalized}`))
    );
  });
}

function claimKey(path: string, raw: string): string {
  const place = path.replace(/\[\d+\]$/, '');
  return `${place}|${raw.replace(/\s+/g, ' ').trim().toLowerCase()}`;
}

function claimKeys(content: GuideContent): Set<string> {
  return new Set(
    scanGuideClaims(content, []).flatMap((finding) =>
      finding.hits.map((hit) => claimKey(finding.path, hit.text)),
    ),
  );
}

function highestLevel(content: GuideContent): RiskLevel {
  const texts = collectGuideTextFields(content).map((field) => field.value);
  return [...texts, texts.join('\n')]
    .map((text) => evaluateRules(text).level)
    .reduce<RiskLevel>(
      (highest, level) =>
        riskLevelRank(level) > riskLevelRank(highest) ? level : highest,
      'low',
    );
}

export function runFixEditableChecks(
  before: GuideContent,
  after: GuideContent,
  riskLevel: string,
  options: {
    allowedDomains?: readonly string[];
    /** True when `after` is an earlier version of this fix: its numbers were accepted then. */
    restoring?: boolean;
  } = {},
): FixCheckIssue[] {
  const issues: FixCheckIssue[] = [];
  const left = new Map<string, string>();
  const right = new Map<string, string>();
  flatten(before, '', left);
  flatten(after, '', right);
  const keys = Array.from(new Set([...left.keys(), ...right.keys()])).sort();
  for (const path of keys) {
    if (left.get(path) !== right.get(path) && !isEditablePath(path)) {
      issues.push({
        code: 'not_editable',
        path,
        message: 'Only readable text in the listed sections may be edited.',
      });
    }
  }
  // A number that already stood in the same field or list was accepted before;
  // only a new one is refused.
  const knownClaims = claimKeys(options.restoring ? after : before);
  for (const finding of scanGuideClaims(after, [])) {
    const added = finding.hits.filter(
      (hit) => !knownClaims.has(claimKey(finding.path, hit.text)),
    );
    if (added.length === 0) continue;
    issues.push({
      code: 'claims',
      path: finding.path,
      message: `New number: ${added.map((hit) => hit.text).join(', ')}. Only numbers the text already had may stay.`,
    });
  }
  for (const field of collectGuideTextFields(after)) {
    if (/\{\{\s*fact(?::[^}]*)?\s*\}\}/i.test(field.value)) {
      issues.push({
        code: 'raw_code',
        path: field.path,
        message: 'A raw fact code is not allowed.',
      });
    }
    if (
      extractEmails(field.value).length > 0 ||
      extractPhones(field.value).length > 0 ||
      extractLinks(field.value).some(
        (link) => !isAllowedLink(link, options.allowedDomains ?? []),
      )
    ) {
      issues.push({
        code: 'privacy',
        path: field.path,
        message: 'Contact details or links are not allowed.',
      });
    }
  }
  // The rules may need words from two fields, so the text is judged as a whole
  // too. What the unchanged text already gave is not a reason to refuse.
  const highest = highestLevel(after);
  if (
    riskLevelRank(highest) > riskLevelRank(riskLevel as 'low') &&
    riskLevelRank(highest) > riskLevelRank(highestLevel(before))
  ) {
    issues.push({
      code: 'safety',
      path: 'content',
      message: `The text now needs the higher risk level ${highest}.`,
    });
  }
  return issues;
}

import 'server-only';
import { collectGuideTextFields, scanGuideClaims } from '@/modules/guides/checks';
import type { GuideContent } from '@/modules/guides/types';
import {
  extractEmails,
  extractLinks,
  extractPhones,
} from '@/modules/moderation/policy';
import { evaluateRules } from '@/modules/safety/service';
import { riskLevelRank } from '@/modules/safety/types';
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

export function runFixEditableChecks(
  before: GuideContent,
  after: GuideContent,
  riskLevel: string,
  options: { allowedDomains?: readonly string[] } = {},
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
  for (const finding of scanGuideClaims(after, [])) {
    issues.push({
      code: 'claims',
      path: finding.path,
      message: `Value "${finding.value}" is a number claim; keep numbers only where the existing text has them.`,
    });
  }
  let highest = 'low';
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
    const level = evaluateRules(field.value).level;
    if (riskLevelRank(level) > riskLevelRank(highest as 'low')) {
      highest = level;
    }
  }
  if (riskLevelRank(highest as 'low') > riskLevelRank(riskLevel as 'low')) {
    issues.push({
      code: 'safety',
      path: 'content',
      message: `The text now needs the higher risk level ${highest}.`,
    });
  }
  return issues;
}

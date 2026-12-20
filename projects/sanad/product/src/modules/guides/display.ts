// Pure display helpers usable in both browser and server; intentionally omits 'server-only'.
import type { GuideState, GuideView } from './types';

export type SelectedGuide = {
  guide: GuideView | null;
  isActive: boolean;
  notFound: boolean;
};

export function selectGuideFromState(
  state: Pick<GuideState, 'activeGuide' | 'guides'>,
  options: { guideId?: string | null; version?: string | null } = {},
): SelectedGuide {
  const guideId = options.guideId?.trim();
  if (guideId) {
    const found = state.guides.find((guide) => guide.id === guideId) ?? null;
    if (!found) {
      return { guide: null, isActive: false, notFound: true };
    }
    return {
      guide: found,
      isActive: state.activeGuide?.id === found.id,
      notFound: false,
    };
  }
  const versionText = options.version?.trim();
  if (versionText && /^\d+$/.test(versionText)) {
    const version = Number(versionText);
    const versionGuides = state.guides.filter(
      (guide) => guide.version === version,
    );
    const found =
      versionGuides.find(
        (guide) => guide.locale === state.activeGuide?.locale,
      ) ??
      versionGuides[0] ??
      null;
    if (!found) {
      return { guide: null, isActive: false, notFound: true };
    }
    return {
      guide: found,
      isActive: state.activeGuide?.id === found.id,
      notFound: false,
    };
  }
  const active =
    state.activeGuide ??
    state.guides.find((guide) => guide.status === 'ready') ??
    null;
  return {
    guide: active,
    isActive: Boolean(active && state.activeGuide?.id === active.id),
    notFound: false,
  };
}

type FieldWithPath = { path: string; value: string };

function collectStrings(value: unknown, path: string, out: FieldWithPath[]): void {
  if (typeof value === 'string') {
    if (value.length > 0) {
      out.push({ path, value });
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectStrings(item, `${path}[${index}]`, out);
    });
    return;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(
      value as Record<string, unknown>,
    )) {
      if (key === 'sources') {
        continue;
      }
      collectStrings(child, path ? `${path}.${key}` : key, out);
    }
  }
}

export function getGuideUntranslatedPaths(
  guide: Pick<GuideView, 'checks'>,
): string[] {
  const checks = guide.checks;
  if (typeof checks !== 'object' || checks === null || Array.isArray(checks)) {
    return [];
  }
  const translation = (checks as Record<string, unknown>).translation;
  if (
    typeof translation !== 'object' ||
    translation === null ||
    Array.isArray(translation)
  ) {
    return [];
  }
  const rawPaths = (translation as Record<string, unknown>).untranslatedPaths;
  if (!Array.isArray(rawPaths)) {
    return [];
  }
  return rawPaths.filter((item): item is string => typeof item === 'string');
}

export function stepHasUntranslatedParts(
  guide: Pick<GuideView, 'checks' | 'content'>,
  stepKey: string,
): boolean {
  const stepIndex = guide.content.steps.findIndex((step) => step.key === stepKey);
  if (stepIndex < 0) {
    return false;
  }
  const prefix = `steps[${stepIndex}].`;
  return getGuideUntranslatedPaths(guide).some((path) =>
    path.startsWith(prefix),
  );
}

export function collectManualCheckValues(guide: GuideView): string[] {
  const values: string[] = [];
  const seen = new Set<string>();
  const add = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) {
      return;
    }
    seen.add(trimmed);
    values.push(trimmed);
  };

  const rawMissing = guide.checks?.missingValues;
  if (Array.isArray(rawMissing)) {
    for (const item of rawMissing) {
      if (typeof item === 'string') {
        add(item);
      }
    }
  }

  const fields: FieldWithPath[] = [];
  collectStrings(guide.content, '', fields);
  const checkPattern = /\{\{\s*check\s*\}\}/i;
  for (const field of fields) {
    if (checkPattern.test(field.value)) {
      add(`check:${field.path}`);
    }
  }

  return values;
}

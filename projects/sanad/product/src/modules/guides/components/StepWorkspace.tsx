'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Clock,
  RotateCw,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DocumentTitle,
  Field,
  Notice,
  RiskBadge,
  Switch,
  Tech,
  Textarea,
  TrustBadge,
  getButtonClasses,
} from '@/components/ui';
import type { LocaleCode, RiskLevel, UnitsSystem } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import { SpeakButton } from '@/modules/expert/components/SpeakButton';
import { StopButton } from '@/modules/safety/components/StopButton';
import { maxRiskLevel } from '@/modules/safety/types';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import type { Upload } from '@/modules/uploads/types';
import type { FactView } from '@/modules/claims/types';
import type { ProjectDetailView } from '@/modules/projects/types';
import type {
  ChecklistItemView,
  GuideProgressView,
  StepProgressView,
} from '../progress';
import {
  normalizeGuideStepKind,
  type GuideStep,
  type GuideView,
} from '../types';
import { flattenTokens, hasResolvableToken, resolveTokens } from '../tokens';
import { GuideLanguageSwitch } from '@/modules/regions/components/GuideLanguageSwitch';
import { GuideRiskNotice } from './GuideRiskNotice';
import { GuideField, GuideLocaleProvider, GuideText } from './GuideText';
import {
  subscribeQueueEvents,
  usePendingQueue,
  type PendingMutation,
} from './pending-queue';

function isMakeSafeStep(step: GuideStep): boolean {
  return normalizeGuideStepKind(step.kind) === 'make_safe';
}

export type OpenEarlierStep = {
  index: number;
  step: GuideStep;
  makeSafe: boolean;
};

/** Earlier steps (before `stepIndex`) that are neither done nor skipped. */
export function findOpenEarlierSteps(
  steps: readonly GuideStep[],
  progressSteps: readonly { stepKey: string; status: string }[],
  stepIndex: number,
): OpenEarlierStep[] {
  const open: OpenEarlierStep[] = [];
  steps.slice(0, Math.max(stepIndex, 0)).forEach((step, index) => {
    const status =
      progressSteps.find((item) => item.stepKey === step.key)?.status ??
      'todo';
    if (status !== 'done' && status !== 'skipped') {
      open.push({ index, step, makeSafe: isMakeSafeStep(step) });
    }
  });
  return open;
}

/**
 * What finishing the current step needs: refused because a make-safe step is
 * still open, a confirmation because other earlier steps are open, or nothing.
 */
export function finishStepCheck(
  steps: readonly GuideStep[],
  progressSteps: readonly { stepKey: string; status: string }[],
  stepIndex: number,
): 'make_safe_open' | 'confirm_earlier_open' | 'ok' {
  const open = findOpenEarlierSteps(steps, progressSteps, stepIndex);
  if (open.some((item) => item.makeSafe)) {
    return 'make_safe_open';
  }
  return open.length > 0 ? 'confirm_earlier_open' : 'ok';
}

/** The message key for a refused progress change, from the 409 details code. */
export function progressConflictMessageKey(
  payload: unknown,
): 'errors.makeSafeSkip' | 'errors.earlierOpen' | null {
  const code = (
    payload as { error?: { details?: { code?: unknown } | null } } | null
  )?.error?.details?.code;
  if (code === 'make_safe_step_open') {
    return 'errors.makeSafeSkip';
  }
  if (code === 'earlier_steps_open') {
    return 'errors.earlierOpen';
  }
  return null;
}

export type StepWorkspaceProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey: string;
  locale: LocaleCode;
  country: string | null;
  units?: UnitsSystem;
  facts: readonly FactView[];
  initialProgress: GuideProgressView;
  initialChecklist: readonly ChecklistItemView[];
  safetyItems: readonly { itemKey: string; label: string }[];
  /** The level of the job as it is now; the guide keeps the one it was written at. */
  currentRiskLevel?: RiskLevel | null;
  readOnly?: boolean;
  untranslatedStep?: boolean;
  visualsSlot?: ReactNode;
  assistantSlot?: ReactNode;
};

type ChecklistKind = 'tool' | 'material' | 'safety' | 'inspection';

type WakeLockSentinelLike = {
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
};

function checklistKey(
  kind: ChecklistKind,
  itemKey: string,
  guideId: string | null,
): string {
  return `${kind}|${guideId ?? ''}|${itemKey}`;
}

function recomputeView(
  previous: GuideProgressView,
  steps: StepProgressView[],
): GuideProgressView {
  const statuses: Record<string, StepProgressView['status']> = {};
  const byStepKey: Record<string, StepProgressView> = {};
  for (const step of steps) {
    statuses[step.stepKey] = step.status;
    byStepKey[step.stepKey] = step;
  }
  const doneCount = steps.filter((step) => step.status === 'done').length;
  const closedCount = steps.filter(
    (step) => step.status === 'done' || step.status === 'skipped',
  ).length;
  const totalCount = steps.length;
  const percent =
    totalCount > 0 ? Math.round((closedCount / totalCount) * 100) : 0;
  return {
    ...previous,
    steps,
    items: steps,
    statuses,
    byStepKey,
    doneCount,
    completedCount: doneCount,
    totalCount,
    total: totalCount,
    percent,
    progress: percent,
  };
}

function applyPendingProgressOverlay(
  previous: GuideProgressView,
  pending: PendingMutation[],
  guideId: string,
): GuideProgressView {
  let steps = previous.steps;
  let changed = false;
  const ensureSteps = () => {
    if (!changed) {
      steps = previous.steps.map((step) => ({ ...step }));
      changed = true;
    }
  };
  for (const mutation of pending) {
    if (
      mutation.kind !== 'progress' ||
      mutation.body.guideId !== guideId ||
      typeof mutation.body.stepKey !== 'string'
    ) {
      continue;
    }
    const key = mutation.body.stepKey;
    const status = mutation.body.status;
    if (
      status !== 'todo' &&
      status !== 'doing' &&
      status !== 'done' &&
      status !== 'skipped'
    ) {
      continue;
    }
    const target = steps.find((step) => step.stepKey === key);
    if (!target) {
      continue;
    }
    ensureSteps();
    const liveTarget = steps.find((step) => step.stepKey === key);
    if (!liveTarget) {
      continue;
    }
    if (liveTarget.status !== status) {
      liveTarget.status = status;
      liveTarget.isOpen = status === 'todo' || status === 'doing';
    }
    if (mutation.body.note !== undefined) {
      liveTarget.note =
        mutation.body.note === null
          ? null
          : String(mutation.body.note).trim().length > 0
            ? String(mutation.body.note)
            : null;
    }
  }
  if (!changed) {
    return previous;
  }
  const statuses: Record<string, StepProgressView['status']> = {};
  const byStepKey: Record<string, StepProgressView> = {};
  for (const step of steps) {
    statuses[step.stepKey] = step.status;
    byStepKey[step.stepKey] = step;
  }
  const doneCount = steps.filter((step) => step.status === 'done').length;
  const closedCount = steps.filter(
    (step) => step.status === 'done' || step.status === 'skipped',
  ).length;
  const totalCount = steps.length;
  const percent =
    totalCount > 0 ? Math.round((closedCount / totalCount) * 100) : 0;
  return {
    ...previous,
    steps,
    items: steps,
    statuses,
    byStepKey,
    doneCount,
    completedCount: doneCount,
    totalCount,
    total: totalCount,
    percent,
    progress: percent,
    started: steps.some((step) => step.status !== 'todo'),
  };
}

function collectStepFactIds(
  step: GuideStep,
  extraTexts: readonly string[] = [],
): Set<string> {
  const ids = new Set(step.factIds);
  const tokenPattern = /\{\{\s*fact\s*:\s*([^{}]+?)\s*\}\}/gi;
  const texts = [
    step.title,
    step.goal,
    ...step.instructions,
    ...step.warnings,
    ...step.mistakes,
    step.observe,
    step.doneWhen,
    step.photoCheck,
    step.visualHint,
    ...step.problems.map((problem) => problem.sign),
    ...step.problems.map((problem) => problem.cause),
    ...step.problems.map((problem) => problem.action),
    ...extraTexts,
  ];
  for (const text of texts) {
    let match: RegExpExecArray | null = tokenPattern.exec(text);
    while (match !== null) {
      const id = (match[1] ?? '').trim();
      if (id) {
        ids.add(id);
      }
      match = tokenPattern.exec(text);
    }
    tokenPattern.lastIndex = 0;
  }
  return ids;
}

type StepSource = {
  documentId: string;
  title: string;
  pages: string;
  trust: FactView['trust'];
};

function collectStepSources(
  step: GuideStep,
  facts: readonly FactView[],
  guide: GuideView,
  fallbackTitle: string,
  extraTexts: readonly string[] = [],
): StepSource[] {
  const ids = collectStepFactIds(step, extraTexts);
  if (ids.size === 0) {
    return [];
  }
  const sources = new Map<string, StepSource>();
  for (const fact of facts) {
    if (!ids.has(fact.id) || !fact.documentId) {
      continue;
    }
    if (sources.has(fact.documentId)) {
      continue;
    }
    const fromGuide = guide.content.sources.find(
      (source) => source.documentId === fact.documentId,
    );
    sources.set(
      fact.documentId,
      fromGuide
        ? {
            documentId: fromGuide.documentId,
            title: fromGuide.title,
            pages: fromGuide.pages,
            trust: fromGuide.trust,
          }
        : {
            documentId: fact.documentId,
            title: fact.documentTitle ?? fallbackTitle,
            pages: fact.page !== null ? String(fact.page) : '',
            trust: fact.trust,
          },
    );
  }
  return Array.from(sources.values());
}

export function StepWorkspace({
  project,
  guide,
  stepKey,
  locale,
  country,
  units,
  facts,
  initialProgress,
  initialChecklist,
  safetyItems,
  currentRiskLevel = null,
  readOnly = false,
  untranslatedStep = false,
  visualsSlot,
  assistantSlot,
}: StepWorkspaceProps) {
  const t = useTranslations('workspace');
  const tClaims = useTranslations('claims');
  const tRegions = useTranslations('regions');
  const router = useRouter();
  const content = guide.content;
  const stepIndex = content.steps.findIndex((item) => item.key === stepKey);
  const step = stepIndex >= 0 ? content.steps[stepIndex] : null;
  const totalSteps = content.steps.length;

  const initialStepProgress =
    initialProgress.steps.find((item) => item.stepKey === stepKey) ?? null;

  const [progress, setProgress] = useState<GuideProgressView>(initialProgress);
  const [checkMap, setCheckMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const item of initialChecklist) {
      map[checklistKey(item.kind, item.itemKey, item.guideId)] = item.checked;
    }
    if (initialStepProgress?.doneWhenChecked) {
      map[checklistKey('inspection', stepKey, guide.id)] = true;
    }
    return map;
  });
  const [note, setNote] = useState(initialStepProgress?.note ?? '');
  const [photos, setPhotos] = useState<Upload[]>(
    initialStepProgress?.photos ??
      initialProgress.photos.filter((photo) => photo.stepKey === stepKey),
  );
  const [largeText, setLargeText] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const [screenOn, setScreenOn] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const [acknowledgedEssential, setAcknowledgedEssential] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [openProblems, setOpenProblems] = useState<Record<number, boolean>>({});
  const [statusError, setStatusError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);
  const navMutationRef = useRef<string | null>(null);
  const previousStatusRef = useRef<GuideProgressView['steps'][number]['status']>(
    'todo',
  );
  const autoStartedRef = useRef(false);

  const { pending, enqueue, retryNow } = usePendingQueue(project.id);
  const effectiveProgress = applyPendingProgressOverlay(
    progress,
    pending,
    guide.id,
  );
  const effectiveCheckMap: Record<string, boolean> = { ...checkMap };
  for (const mutation of pending) {
    if (mutation.kind !== 'checklist') {
      continue;
    }
    const bodyGuideId =
      typeof mutation.body.guideId === 'string' ? mutation.body.guideId : null;
    const kind = mutation.body.kind;
    if (
      kind !== 'tool' &&
      kind !== 'material' &&
      kind !== 'safety' &&
      kind !== 'inspection'
    ) {
      continue;
    }
    if (kind === 'safety') {
      if (bodyGuideId !== null) {
        continue;
      }
    } else if (bodyGuideId !== guide.id) {
      continue;
    }
    effectiveCheckMap[
      checklistKey(kind, String(mutation.body.itemKey ?? ''), bodyGuideId)
    ] = mutation.body.checked === true;
  }
  const liveStep =
    effectiveProgress.steps.find((item) => item.stepKey === stepKey) ?? null;
  const stepStatus = liveStep?.status ?? 'todo';
  const doneWhenChecked =
    effectiveCheckMap[checklistKey('inspection', stepKey, guide.id)] === true;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (
          window.localStorage.getItem('sanad.workspace.textSize') === 'large'
        ) {
          setLargeText(true);
        }
      } catch {
        // Ignore storage failures.
      }
      const nav = navigator as Navigator & {
        wakeLock?: {
          request?: (type: 'screen') => Promise<WakeLockSentinelLike>;
        };
      };
      setWakeLockSupported(
        Boolean(nav.wakeLock && typeof nav.wakeLock.request === 'function'),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
      }
    };
  }, []);

  const navigateNext = useCallback(() => {
    if (!step) {
      return;
    }
    const query = readOnly ? `?guideId=${encodeURIComponent(guide.id)}` : '';
    const next = content.steps[stepIndex + 1];
    if (next) {
      router.push(
        `/projects/${project.id}/guide/step/${encodeURIComponent(next.key)}${query}`,
      );
    } else {
      router.push(`/projects/${project.id}/guide${query}`);
    }
  }, [content.steps, guide.id, project.id, readOnly, router, step, stepIndex]);

  useEffect(() => {
    if (readOnly || autoStartedRef.current || !step) {
      return;
    }
    autoStartedRef.current = true;
    if (
      stepStatus === 'todo' &&
      stepIndex === initialProgress.currentStepIndex
    ) {
      enqueue({
        kind: 'progress',
        url: `/api/projects/${encodeURIComponent(project.id)}/progress`,
        method: 'PUT',
        body: {
          guideId: guide.id,
          stepKey,
          status: 'doing',
        },
      });
    }
  }, [
    readOnly,
    step,
    stepStatus,
    stepIndex,
    initialProgress.currentStepIndex,
    stepKey,
    guide.id,
    project.id,
    enqueue,
  ]);

  useEffect(() => {
    return subscribeQueueEvents(project.id, (event) => {
      const { mutation } = event;
      if (
        mutation.kind === 'progress' &&
        mutation.body.guideId === guide.id &&
        mutation.body.stepKey === stepKey
      ) {
        if (!event.ok) {
          setStatusError(
            (() => {
              const conflictKey = progressConflictMessageKey(event.payload);
              if (conflictKey) {
                return t(conflictKey);
              }
              const payload = event.payload as
                | { error?: { message?: string } }
                | null;
              return payload?.error?.message ?? t('step.saveError');
            })(),
          );
          if (navMutationRef.current === mutation.id) {
            navMutationRef.current = null;
            setProgress((previous) =>
              recomputeView(
                previous,
                previous.steps.map((item) =>
                  item.stepKey === stepKey
                    ? {
                        ...item,
                        status: previousStatusRef.current,
                        isOpen:
                          previousStatusRef.current === 'todo' ||
                          previousStatusRef.current === 'doing',
                      }
                    : item,
                ),
              ),
            );
          }
          return;
        }
        const payload = event.payload as
          | {
              progressView?: GuideProgressView;
              steps?: StepProgressView[];
              ignored?: boolean;
              step?: StepProgressView | null;
              error?: unknown;
            }
          | null;
        const view = payload?.progressView
          ? payload.progressView
          : payload && Array.isArray(payload.steps)
            ? (payload as unknown as GuideProgressView)
            : null;
        if (view) {
          setProgress(view);
          const updated = view.steps.find(
            (item) => item.stepKey === stepKey,
          );
          if (updated && mutation.body.note !== undefined) {
            setNote(updated.note ?? '');
            setNoteSaved(true);
          }
          if (payload?.ignored) {
            setStatusError(t('errors.newerChange'));
          } else {
            setStatusError(null);
          }
          if (
            mutation.body.status === 'done' &&
            navMutationRef.current === mutation.id
          ) {
            navMutationRef.current = null;
            if (updated?.status === 'done') {
              navigateNext();
            } else {
              setStatusError(t('errors.newerChange'));
            }
          }
        } else if (payload?.ignored) {
          setStatusError(t('errors.newerChange'));
          navMutationRef.current = null;
        }
        return;
      }
      if (mutation.kind !== 'checklist') {
        return;
      }
      const bodyGuideId =
        typeof mutation.body.guideId === 'string' ? mutation.body.guideId : null;
      const kind = mutation.body.kind;
      if (
        kind !== 'tool' &&
        kind !== 'material' &&
        kind !== 'safety' &&
        kind !== 'inspection'
      ) {
        return;
      }
      if (kind === 'safety') {
        if (bodyGuideId !== null) {
          return;
        }
      } else if (bodyGuideId !== guide.id) {
        return;
      }
      const itemKey = String(mutation.body.itemKey ?? '');
      const key = checklistKey(kind, itemKey, bodyGuideId);
      if (!event.ok) {
        setStatusError(t('step.saveError'));
        return;
      }
      const payload = event.payload as {
        item?: { itemKey?: string; checked?: boolean };
        checklist?: ChecklistItemView[];
      } | null;
      if (payload?.item?.itemKey) {
        const resolvedKey = checklistKey(
          kind,
          payload.item.itemKey,
          bodyGuideId,
        );
        setCheckMap((previous) => ({
          ...previous,
          [resolvedKey]: payload.item?.checked === true,
        }));
      } else if (Array.isArray(payload?.checklist)) {
        setCheckMap((previous) => {
          const next = { ...previous };
          for (const item of payload.checklist ?? []) {
            next[checklistKey(item.kind, item.itemKey, item.guideId)] =
              item.checked;
          }
          return next;
        });
      } else {
        setCheckMap((previous) => ({
          ...previous,
          [key]: mutation.body.checked === true,
        }));
      }
      if (kind === 'inspection' && itemKey === stepKey) {
        setStatusError(null);
      }
    });
  }, [project.id, guide.id, stepKey, t, navigateNext]);

  const updateChecklist = (
    kind: Exclude<ChecklistKind, 'material'>,
    itemKey: string,
    checked: boolean,
    forGuideId: string | null,
  ) => {
    if (readOnly || !step) {
      return;
    }
    setStatusError(null);
    const key = checklistKey(kind, itemKey, forGuideId);
    setCheckMap((previous) => ({ ...previous, [key]: checked }));
    enqueue({
      kind: 'checklist',
      url: `/api/projects/${encodeURIComponent(project.id)}/checklist`,
      method: 'PUT',
      body: {
        guideId: forGuideId,
        kind,
        itemKey,
        checked,
      },
    });
  };

  const submitStatus = (status: 'done', confirmOpenEarlier: boolean) => {
    if (readOnly || !step) {
      return;
    }
    const currentStatus = stepStatus;
    previousStatusRef.current = currentStatus;
    setStatusError(null);
    setProgress((previous) =>
      recomputeView(
        previous,
        previous.steps.map((item) =>
          item.stepKey === stepKey
            ? {
                ...item,
                status,
                note,
                isOpen: false,
                completedAt: new Date().toISOString(),
              }
            : item,
        ),
      ),
    );
    const mutation = enqueue({
      kind: 'progress',
      url: `/api/projects/${encodeURIComponent(project.id)}/progress`,
      method: 'PUT',
      body: {
        guideId: guide.id,
        stepKey,
        status,
        note,
        ...(confirmOpenEarlier ? { confirmOpenEarlier: true } : {}),
      },
    });
    navMutationRef.current = mutation.id;
  };

  const saveNote = () => {
    if (readOnly || !step) {
      return;
    }
    setStatusError(null);
    setNoteSaved(false);
    setProgress((previous) =>
      recomputeView(
        previous,
        previous.steps.map((item) =>
          item.stepKey === stepKey ? { ...item, note } : item,
        ),
      ),
    );
    enqueue({
      kind: 'progress',
      url: `/api/projects/${encodeURIComponent(project.id)}/progress`,
      method: 'PUT',
      body: {
        guideId: guide.id,
        stepKey,
        status: stepStatus === 'todo' ? 'todo' : stepStatus,
        note,
      },
    });
  };

  const openMakeSafeStep =
    findOpenEarlierSteps(content.steps, effectiveProgress.steps, stepIndex).find(
      (item) => item.makeSafe,
    ) ?? null;

  const handleDone = () => {
    if (!step || readOnly) {
      return;
    }
    if (stepStatus === 'done') {
      navigateNext();
      return;
    }
    if (!doneWhenChecked) {
      return;
    }
    const check = finishStepCheck(
      content.steps,
      effectiveProgress.steps,
      stepIndex,
    );
    if (check === 'make_safe_open') {
      // The server refuses this (409 make_safe_step_open), so no dialog.
      setStatusError(t('errors.makeSafeSkip'));
      return;
    }
    if (check === 'confirm_earlier_open') {
      setConfirmOpen(true);
      return;
    }
    submitStatus('done', false);
  };

  const toggleWakeLock = async (next: boolean) => {
    if (!next) {
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      setScreenOn(false);
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {
          // Ignore release failures.
        }
      }
      return;
    }
    try {
      const nav = navigator as Navigator & {
        wakeLock?: {
          request?: (type: 'screen') => Promise<WakeLockSentinelLike>;
        };
      };
      const sentinel = await nav.wakeLock?.request?.('screen');
      if (!sentinel) {
        setScreenOn(false);
        return;
      }
      wakeLockRef.current = sentinel;
      setScreenOn(true);
      sentinel.addEventListener?.('release', () => {
        if (wakeLockRef.current === sentinel) {
          wakeLockRef.current = null;
          setScreenOn(false);
        }
      });
    } catch {
      setScreenOn(false);
    }
  };

  const handlePhotoUploaded = async (upload: Upload) => {
    setPhotoError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(project.id)}/uploads`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ uploadIds: [upload.id], stepKey }),
        },
      );
      if (!response.ok) {
        setPhotoError(t('photo.saveFailed'));
        return;
      }
      setPhotos((previous) =>
        previous.some((photo) => photo.id === upload.id)
          ? previous
          : [...previous, upload],
      );
    } catch {
      setPhotoError(t('photo.saveFailed'));
    }
  };

  const stepPhotos = photos;
  const stepPending = pending.some(
    (mutation) =>
      (mutation.kind === 'progress' &&
        mutation.body.guideId === guide.id &&
        mutation.body.stepKey === stepKey) ||
      (mutation.kind === 'checklist' &&
        ((mutation.body.kind === 'inspection' &&
          mutation.body.guideId === guide.id &&
          mutation.body.itemKey === stepKey) ||
          (mutation.body.kind === 'safety' &&
            mutation.body.guideId === null) ||
          ((mutation.body.kind === 'tool' ||
            mutation.body.kind === 'material') &&
            mutation.body.guideId === guide.id))),
  );

  if (!step) {
    return (
      <Notice tone="danger" live>
        {t('errors.stepNotFound')}
      </Notice>
    );
  }

  const stepTools = step.toolKeys
    .map((key) => content.tools.find((tool) => tool.key === key))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
  const stepMaterials = step.materialKeys
    .map((key) => content.materials.find((material) => material.key === key))
    .filter((material): material is NonNullable<typeof material> =>
      Boolean(material),
    );
  const stepItemTexts = [
    ...stepTools.flatMap((tool) => [
      tool.name,
      tool.originalName ?? '',
      tool.purpose,
      tool.why,
      tool.size ?? '',
      tool.buyingTips,
      ...tool.alternatives,
    ]),
    ...stepMaterials.flatMap((material) => [
      material.name,
      material.spec ?? '',
      material.compatibility ?? '',
      material.note ?? '',
      material.unit,
      typeof material.quantity === 'string'
        ? material.quantity
        : String(material.quantity ?? ''),
    ]),
  ];
  const stepSources = collectStepSources(
    step,
    facts,
    guide,
    t('sources.title'),
    stepItemTexts,
  );
  const riskLevel = maxRiskLevel(guide.riskLevel, currentRiskLevel ?? 'low');
  const highRisk = riskLevel === 'high';
  const safetyToolItems = content.tools.filter(
    (tool) => tool.group === 'safety',
  );
  const safetyRequirementsReady = safetyItems.every(
    (item) =>
      effectiveCheckMap[checklistKey('safety', item.itemKey, null)] === true,
  );
  const safetyEquipmentReady = safetyToolItems.every(
    (tool) =>
      effectiveCheckMap[checklistKey('tool', tool.key, guide.id)] === true,
  );
  const highSafetyReady =
    !highRisk || (safetyRequirementsReady && safetyEquipmentReady);
  const essentialTools = content.tools.filter(
    (tool) => tool.group === 'essential',
  );
  const missingEssential = essentialTools.filter(
    (tool) =>
      effectiveCheckMap[checklistKey('tool', tool.key, guide.id)] !== true,
  );
  const showEssentialNotice =
    stepIndex === 0 &&
    missingEssential.length > 0 &&
    !acknowledgedEssential &&
    !readOnly;
  const instructionFontSize = largeText ? '22px' : '18px';
  const guideQuery = readOnly
    ? `?guideId=${encodeURIComponent(guide.id)}`
    : '';
  const backHref =
    stepIndex > 0
      ? `/projects/${project.id}/guide/step/${encodeURIComponent(
          content.steps[stepIndex - 1]!.key,
        )}${guideQuery}`
      : `/projects/${project.id}/guide${guideQuery}`;
  const checkSpokenLabel = tClaims('checkManualSpoken');
  const speakText = [
    step.title,
    step.goal,
    ...step.warnings,
    ...step.instructions,
    step.observe,
    step.doneWhen,
  ]
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .map((part) =>
      resolveTokens(part, facts)
        .map((token) =>
          token.type === 'fact'
            ? token.text
            : token.type === 'check'
              ? checkSpokenLabel
              : token.text,
        )
        .join(''),
    )
    .join('. ');
  const canFinish =
    !readOnly &&
    doneWhenChecked &&
    !(stepIndex === 0 && highRisk && !highSafetyReady);

  return (
    <GuideLocaleProvider locale={guide.locale} units={units}>
    <div
      className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-[calc(14rem+env(safe-area-inset-bottom))] lg:max-w-5xl lg:pb-44"
      data-testid="step-page"
      data-step-key={step.key}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/projects/${project.id}/guide${guideQuery}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-4 w-4 shrink-0 rtl:-scale-x-100"
          />
          <span>{t('backToGuide')}</span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <GuideLanguageSwitch
            projectId={project.id}
            currentLocale={guide.locale}
            disabled={stepPending || readOnly}
          />
          <Switch
            label={t('step.textSize')}
            description={`${t('step.normalText')} / ${t('step.largeText')}`}
            checked={largeText}
            onCheckedChange={(checked) => {
              setLargeText(checked);
              try {
                window.localStorage.setItem(
                  'sanad.workspace.textSize',
                  checked ? 'large' : 'normal',
                );
              } catch {
                // Ignore storage failures.
              }
            }}
          />
          {wakeLockSupported ? (
            <Switch
              label={t('step.keepScreenOn')}
              description={t('step.keepScreenOnDesc')}
              checked={screenOn}
              onCheckedChange={(checked) => void toggleWakeLock(checked)}
            />
          ) : null}
          <SpeakButton text={speakText} locale={locale} />
        </div>
      </div>

      <DocumentTitle
        parts={[
          t('steps.stepProgress', { current: stepIndex + 1, total: totalSteps }),
          flattenTokens(step.title, facts, tClaims('checkManual')),
        ]}
      />
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p
            data-testid="step-progress"
            className="text-sm font-semibold text-primary"
          >
            {t('steps.stepProgress', {
              current: stepIndex + 1,
              total: totalSteps,
            })}
          </p>
          <RiskBadge level={riskLevel} />
          <TrustBadge level={guide.trust} />
          {readOnly ? (
            <Badge tone="neutral">{t('step.readOnly')}</Badge>
          ) : null}
          {stepIndex > initialProgress.currentStepIndex &&
          initialProgress.currentStepIndex >= 0 ? (
            <Badge tone="info">{t('step.previewMode')}</Badge>
          ) : null}
          {stepStatus === 'doing' ? (
            <Badge tone="primary">{t('steps.status.doing')}</Badge>
          ) : null}
          {stepStatus === 'done' ? (
            <Badge tone="success">{t('steps.status.done')}</Badge>
          ) : null}
        </div>
        <GuideRiskNotice
          projectId={project.id}
          guideLevel={guide.riskLevel}
          currentLevel={currentRiskLevel}
        />
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
          <GuideText
            text={step.title}
            facts={facts}
            locale={locale}
            className="text-2xl font-semibold text-ink sm:text-3xl"
          />
        </h1>
        <div className="max-w-[68ch] text-base text-muted">
          <span>{t('step.goal')}: </span>
          <GuideText
            text={step.goal}
            facts={facts}
            locale={locale}
            className="inline"
          />
        </div>
        {readOnly ? (
          <Notice tone="info">{t('readOnlyStep')}</Notice>
        ) : null}
        {untranslatedStep ? (
          <div data-testid="step-untranslated-notice">
            <Notice tone="warning">
              {tRegions('languageSwitch.untranslatedStepNotice')}
            </Notice>
          </div>
        ) : null}
      </header>

      {statusError ? (
        <div data-testid="step-error">
          <Notice tone="danger" live>
            {statusError}
            {statusError === t('errors.makeSafeSkip') && openMakeSafeStep ? (
              <>
                {' '}
                <Link
                  href={`/projects/${project.id}/guide/step/${encodeURIComponent(openMakeSafeStep.step.key)}`}
                  className="font-semibold underline"
                  data-testid="make-safe-step-link"
                >
                  {t('errors.makeSafeGoTo', {
                    step: openMakeSafeStep.index + 1,
                  })}
                </Link>
              </>
            ) : null}
          </Notice>
        </div>
      ) : null}

      {step.warnings.length > 0 ? (
        <section data-testid="step-warnings">
          <Notice tone="warning" title={t('step.warnings')} live>
            <ul className="flex list-disc flex-col gap-1.5 ps-5">
              {step.warnings.map((warning, index) => (
                <li key={`warning-${index}`}>
                  <GuideText text={warning} facts={facts} locale={locale} />
                </li>
              ))}
            </ul>
          </Notice>
        </section>
      ) : null}

      {stepIndex === 0 && highRisk ? (
        <Card padding="md" data-testid="high-safety-gate">
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <ShieldAlert
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-danger"
              />
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  {t('step.highSafetyTitle')}
                </h2>
                <p className="text-sm text-muted">{t('step.highSafetyBody')}</p>
              </div>
            </div>
            {safetyItems.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {safetyItems.map((item) => (
                  <li key={item.itemKey} className="flex flex-col gap-1">
                    <Checkbox
                      id={`step-safety-${item.itemKey}`.replace(
                        /[^a-zA-Z0-9_-]/g,
                        '-',
                      )}
                      data-testid={`step-safety-check-${item.itemKey}`}
                      label={flattenTokens(
                        item.label,
                        facts,
                        tClaims('checkManual'),
                      )}
                      checked={
                        effectiveCheckMap[
                          checklistKey('safety', item.itemKey, null)
                        ] === true
                      }
                      disabled={readOnly}
                      onChange={(event) =>
                        updateChecklist(
                          'safety',
                          item.itemKey,
                          event.target.checked,
                          null,
                        )
                      }
                    />
                    {hasResolvableToken(item.label) ? (
                      <GuideField
                        text={item.label}
                        facts={facts}
                        locale={locale}
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {safetyToolItems.length > 0 ? (
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-ink">
                  {t('step.safetyEquipment')}
                </p>
                <ul className="flex flex-col gap-1">
                  {safetyToolItems.map((tool) => (
                    <li key={tool.key} className="flex flex-col gap-1">
                      <Checkbox
                        id={`step-safety-tool-${tool.key}`.replace(
                          /[^a-zA-Z0-9_-]/g,
                          '-',
                        )}
                        data-testid={`step-safety-tool-check-${tool.key}`}
                        label={flattenTokens(
                          tool.name,
                          facts,
                          tClaims('checkManual'),
                        )}
                        checked={
                          effectiveCheckMap[
                            checklistKey('tool', tool.key, guide.id)
                          ] === true
                        }
                        disabled={readOnly}
                        onChange={(event) =>
                          updateChecklist(
                            'tool',
                            tool.key,
                            event.target.checked,
                            guide.id,
                          )
                        }
                      />
                      {hasResolvableToken(tool.name) ? (
                        <GuideField
                          text={tool.name}
                          facts={facts}
                          locale={locale}
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {!highSafetyReady ? (
              <Notice tone="danger" live>
                {t('step.highSafetyBlocked')}
              </Notice>
            ) : null}
          </div>
        </Card>
      ) : null}

      {showEssentialNotice ? (
        <Notice
          tone="warning"
          title={t('step.essentialMissingTitle')}
          action={
            <Button
              variant="secondary"
              onClick={() => setAcknowledgedEssential(true)}
              data-testid="continue-anyway"
            >
              {t('step.continueAnyway')}
            </Button>
          }
        >
          <p>{t('step.essentialMissingBody')}</p>
          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5">
            {missingEssential.map((tool) => (
              <li key={tool.key}>
                <GuideField
                  text={tool.name}
                  facts={facts}
                  locale={locale}
                  as="span"
                />
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {stepTools.length > 0 || stepMaterials.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {stepTools.length > 0 ? (
            <Card padding="md" data-testid="step-tools">
              <h2 className="text-base font-semibold text-ink">
                {t('step.tools')}
              </h2>
              <ul className="mt-2 flex flex-col gap-2">
                {stepTools.map((tool) => (
                  <li key={tool.key} className="text-sm text-ink">
                    <span className="font-medium">
                      <GuideField
                        text={tool.name}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    </span>
                    {tool.size ? (
                      <>
                        {' '}
                        <Tech>
                          <GuideField
                            text={tool.size}
                            facts={facts}
                            locale={locale}
                            as="span"
                          />
                        </Tech>
                      </>
                    ) : null}
                    <GuideField
                      text={tool.purpose}
                      facts={facts}
                      locale={locale}
                      as="span"
                      className="block text-muted"
                    />
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
          {stepMaterials.length > 0 ? (
            <Card padding="md" data-testid="step-materials">
              <h2 className="text-base font-semibold text-ink">
                {t('step.materials')}
              </h2>
              <ul className="mt-2 flex flex-col gap-2">
                {stepMaterials.map((material) => (
                  <li key={material.key} className="text-sm text-ink">
                    <span className="font-medium">
                      <GuideField
                        text={material.name}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    </span>{' '}
                    <span className="text-muted">
                      <Tech>
                        <GuideField
                          text={String(material.quantity ?? '')}
                          facts={facts}
                          locale={locale}
                          as="span"
                        />{' '}
                        <GuideField
                          text={material.unit}
                          facts={facts}
                          locale={locale}
                          as="span"
                        />
                      </Tech>
                    </span>
                    {material.spec ? (
                      <GuideField
                        text={material.spec}
                        facts={facts}
                        locale={locale}
                        as="span"
                        className="block text-muted"
                      />
                    ) : null}
                    {material.compatibility ? (
                      <GuideField
                        text={material.compatibility}
                        facts={facts}
                        locale={locale}
                        as="span"
                        className="block text-muted"
                      />
                    ) : null}
                    {material.note ? (
                      <GuideField
                        text={material.note}
                        facts={facts}
                        locale={locale}
                        as="span"
                        className="block text-muted"
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      ) : null}

      <section className="flex flex-col gap-3" data-testid="step-instructions">
        <h2 className="text-xl font-semibold text-ink">
          {t('step.instructions')}
        </h2>
        <ol
          className="flex list-decimal flex-col gap-4 ps-6 font-normal text-ink"
          style={{
            fontSize: instructionFontSize,
            lineHeight: 1.7,
          }}
        >
          {step.instructions.map((instruction, index) => (
            <li key={`instruction-${index}`} className="ps-1">
              <GuideText
                text={instruction}
                facts={facts}
                locale={locale}
                style={{
                  fontSize: 'inherit',
                  lineHeight: 'inherit',
                }}
              />
            </li>
          ))}
        </ol>
      </section>

      {visualsSlot}

      {step.observe ? (
        <section className="flex flex-col gap-2" data-testid="step-observe">
          <h2 className="text-xl font-semibold text-ink">
            {t('step.youShouldSee')}
          </h2>
          <GuideText text={step.observe} facts={facts} locale={locale} />
        </section>
      ) : null}

      <Card padding="md" data-testid="step-done-when">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-ink">
            {t('step.doneWhen')}
          </h2>
          <GuideText text={step.doneWhen} facts={facts} locale={locale} />
          <Checkbox
            id={`done-when-${step.key}`.replace(/[^a-zA-Z0-9_-]/g, '-')}
            data-testid="done-when-checkbox"
            label={t('step.doneWhenTick')}
            checked={doneWhenChecked}
            disabled={readOnly}
            onChange={(event) =>
              updateChecklist(
                'inspection',
                step.key,
                event.target.checked,
                guide.id,
              )
            }
          />
        </div>
      </Card>

      {step.mistakes.length > 0 ? (
        <details className="rounded-card border border-line bg-card p-4">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-base font-semibold text-ink">
            <TriangleAlert
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-warning"
            />
            <span>{t('step.mistakes')}</span>
          </summary>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 text-sm text-ink">
            {step.mistakes.map((mistake, index) => (
              <li key={`mistake-${index}`}>
                <GuideText text={mistake} facts={facts} locale={locale} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {step.problems.length > 0 ? (
        <section
          className="flex flex-col gap-3"
          data-testid="step-problems"
        >
          <h2 className="text-xl font-semibold text-ink">
            {t('step.ifSomethingGoesWrong')}
          </h2>
          <div className="flex flex-col gap-2">
            {step.problems.map((problem, index) => (
              <details
                key={`problem-${index}`}
                className="rounded-card border border-line bg-card p-4"
                data-testid={`step-problem-${index}`}
                data-stop={problem.stop ? 'true' : 'false'}
                open={openProblems[index] === true}
                onToggle={(event) => {
                  const isOpen = event.currentTarget.open;
                  setOpenProblems((previous) =>
                    previous[index] === isOpen
                      ? previous
                      : { ...previous, [index]: isOpen },
                  );
                }}
              >
                <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-base font-semibold text-ink">
                  <CircleAlert
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-warning"
                  />
                  <GuideText
                    text={problem.sign}
                    facts={facts}
                    locale={locale}
                    className="text-base font-semibold text-ink"
                  />
                </summary>
                <div className="mt-3 flex flex-col gap-2 text-sm text-ink">
                  <div>
                    <p className="font-semibold">{t('step.cause')}</p>
                    <GuideText
                      text={problem.cause}
                      facts={facts}
                      locale={locale}
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{t('step.action')}</p>
                    <GuideText
                      text={problem.action}
                      facts={facts}
                      locale={locale}
                    />
                  </div>
                  {problem.stop && openProblems[index] ? (
                    <div className="flex flex-col gap-2 rounded-control border border-danger/30 bg-danger-soft p-3">
                      <p className="text-sm font-medium text-danger">
                        {t('step.stopAdvice')}
                      </p>
                      <StopButton
                        country={country}
                        locale={locale}
                        label={t('step.stop')}
                        projectId={project.id}
                        guideId={guide.id}
                        stepKey={step.key}
                      />
                    </div>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-2" data-testid="step-sources">
        <h2 className="text-xl font-semibold text-ink">
          {t('step.sources')}
        </h2>
        {stepSources.length === 0 ? (
          <p className="text-sm text-muted">{t('step.noSources')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {stepSources.map((source) => (
              <li
                key={source.documentId}
                className="flex flex-wrap items-center gap-2 rounded-control border border-line bg-card p-3 text-sm"
              >
                <GuideField
                  text={source.title}
                  facts={facts}
                  locale={locale}
                  as="span"
                  className="font-medium text-ink"
                />
                {source.pages ? (
                  <span className="text-muted">
                    <Tech>
                      <GuideField
                        text={source.pages}
                        facts={facts}
                        locale={locale}
                        as="span"
                      />
                    </Tech>
                  </span>
                ) : null}
                <TrustBadge level={source.trust} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {!readOnly ? (
        <Card padding="md" data-testid="step-note">
          <div className="flex flex-col gap-3">
            <Field label={t('step.note')} hint={t('step.notePlaceholder')}>
              <Textarea
                data-testid="step-note-input"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  setNoteSaved(false);
                }}
                placeholder={t('step.notePlaceholder')}
                disabled={readOnly}
              />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={saveNote}
                data-testid="step-note-save"
              >
                {t('step.saveNote')}
              </Button>
              {noteSaved ? (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-success">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                  <span>{t('step.noteSaved')}</span>
                </span>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      <Card padding="md" data-testid="step-photos">
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              {t('step.photos')}
            </h2>
            <p className="text-sm text-muted">{t('step.photosHint')}</p>
          </div>
          {photoError ? (
            <Notice tone="danger" live>
              {photoError}
            </Notice>
          ) : null}
          {stepPhotos.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stepPhotos.map((photo) => (
                <li
                  key={photo.id}
                  className="overflow-hidden rounded-card border border-line bg-page"
                >
                  <Image
                    src={photo.thumbUrl ?? photo.url}
                    alt={note.trim() || t('step.photoAlt', { step: stepIndex + 1 })}
                    width={320}
                    height={320}
                    unoptimized
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{t('step.noPhotos')}</p>
          )}
          {!readOnly ? (
            <UploadButton
              kinds={['image']}
              multiple
              onUploaded={(upload) => void handlePhotoUploaded(upload)}
              onError={(message) => setPhotoError(message || t('photo.uploadFailed'))}
            />
          ) : null}
        </div>
      </Card>

      {assistantSlot}

      <div
        className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 border-t border-line bg-card/95 px-3 py-2 shadow-[var(--shadow-float)] backdrop-blur-sm lg:start-64 lg:bottom-0"
        data-testid="step-bottom-bar"
      >
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2">
          {stepPending ? (
            <div
              data-testid="pending-save-indicator"
              role="status"
              className="flex flex-wrap items-center gap-2 rounded-control border border-warning/30 bg-warning-soft px-2 py-1.5 text-xs font-medium text-ink"
            >
              <span>{t('step.notSavedYet')}</span>
              <button
                type="button"
                onClick={retryNow}
                className="inline-flex min-h-9 items-center gap-1 rounded-control border border-line bg-card px-2 text-xs font-medium text-primary"
              >
                <RotateCw aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{t('step.retryNow')}</span>
              </button>
            </div>
          ) : null}
          <div className="flex w-full items-center gap-2">
            <Link
              href={backHref}
              className={getButtonClasses({
                variant: 'secondary',
                size: 'lg',
                className: 'min-h-[52px] shrink-0 px-3',
              })}
              data-testid="step-back-button"
            >
              <ArrowLeft
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rtl:-scale-x-100"
              />
              <span>{t('step.back')}</span>
            </Link>
            <Button
              variant="action"
              size="lg"
              className="min-h-[52px] min-w-0 flex-1 px-3 text-[15px] sm:text-base"
              onClick={handleDone}
              disabled={readOnly || !canFinish}
              data-testid="step-next-button"
            >
              <span className="truncate">{t('step.next')}</span>
            </Button>
            <StopButton
              country={country}
              locale={locale}
              label={t('step.stop')}
              size="lg"
              className="min-h-[52px] shrink-0 px-3"
              projectId={project.id}
              guideId={guide.id}
              stepKey={step.key}
            />
          </div>
          {!canFinish && !readOnly ? (
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>
                {stepIndex === 0 && highRisk && !highSafetyReady
                  ? t('step.highSafetyBlocked')
                  : t('step.doneWhen')}
              </span>
            </p>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          submitStatus('done', true);
        }}
        title={t('step.earlierOpenTitle')}
        description={t('step.earlierOpenBody')}
        confirmLabel={t('step.earlierOpenConfirm')}
        variant="action"
      />
    </div>
    </GuideLocaleProvider>
  );
}

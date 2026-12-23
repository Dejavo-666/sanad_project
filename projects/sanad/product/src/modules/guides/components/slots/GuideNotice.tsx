import { getTranslations } from 'next-intl/server';
import { Notice } from '@/components/ui';
import { ReusedBadge, ShareFixesFirstNotice } from '@/modules/fixes/components/ReusedBadge';
import {
  getFixCounts,
  getFixRowRaw,
  shouldShowFirstGuideShareNoticeForProject,
} from '@/modules/fixes/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideView } from '../../types';

export type GuideNoticeProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
  showShareFixesNotice?: boolean;
};

function readReusedFrom(
  checks: Record<string, unknown> | undefined,
): { fixId: string; label: 'same_model' | 'same_type' } | null {
  if (!checks || typeof checks !== 'object') {
    return null;
  }
  const raw = checks.reusedFrom;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const record = raw as Record<string, unknown>;
  if (typeof record.fixId !== 'string' || record.fixId.trim().length === 0) {
    return null;
  }
  const label =
    record.label === 'same_model' || record.label === 'same_type'
      ? record.label
      : 'same_type';
  return { fixId: record.fixId.trim(), label };
}

async function loadCounts(fixId: string): Promise<{ solved: number; notSolved: number }> {
  try {
    const counts = await getFixCounts(fixId);
    if (counts) {
      return { solved: counts.solved, notSolved: counts.notSolved };
    }
    const row = await getFixRowRaw(fixId);
    if (row) {
      return { solved: row.solved, notSolved: row.notSolved };
    }
  } catch {
    // The badge still works if counts cannot be read.
  }
  return { solved: 0, notSolved: 0 };
}

// Notice at the top of the guide overview (shared fix badge and first-guide
// sharing note), filled by task 29-fix-library.
type GlobalWithActiveTestDb = typeof globalThis & {
  __sanadActiveTestDb__?: unknown;
};

export async function GuideNotice({
  project,
  guide,
  showShareFixesNotice,
}: GuideNoticeProps) {
  const reused = readReusedFrom(guide.checks);
  const hasTestDb = Boolean(
    (globalThis as GlobalWithActiveTestDb).__sanadActiveTestDb__,
  );
  const showFirst =
    typeof showShareFixesNotice === 'boolean'
      ? showShareFixesNotice
      : hasTestDb
        ? await shouldShowFirstGuideShareNoticeForProject(project.id).catch(
            () => false,
          )
        : false;
  const picturesSkipped =
    guide.checks &&
    typeof guide.checks === 'object' &&
    guide.checks.picturesSkipped === true;
  if (!reused && !showFirst && !picturesSkipped) {
    return null;
  }
  const counts = reused ? await loadCounts(reused.fixId) : null;
  const tPlans = picturesSkipped ? await getTranslations('plans') : null;
  return (
    <div className="flex flex-col gap-3" data-testid="guide-notice">
      {reused ? (
        <ReusedBadge
          projectId={project.id}
          fixId={reused.fixId}
          label={reused.label}
          solved={counts?.solved ?? 0}
          notSolved={counts?.notSolved ?? 0}
        />
      ) : null}
      {showFirst ? <ShareFixesFirstNotice projectId={project.id} /> : null}
      {picturesSkipped && tPlans ? (
        <div data-testid="guide-pictures-skipped">
          <Notice tone="info">{tPlans('limit.picturesSkipped')}</Notice>
        </div>
      ) : null}
    </div>
  );
}

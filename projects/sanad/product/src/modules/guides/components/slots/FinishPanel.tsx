import type { ReactNode } from 'react';
import type { RiskLevel } from '@/db/schema';
import { getActiveGuide } from '@/modules/guides/service';
import { getChecklist, getProgress } from '@/modules/guides/progress';
import { getRiskLevelNow } from '@/modules/safety/service';
import { listEvents } from '@/modules/projects/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import {
  FinishClient,
  type FinishPhoto,
} from '@/modules/records/components/FinishClient';
import type { PhotoRole } from '@/modules/records/types';
import {
  getProjectPhotoRoles,
  getRecord,
  listMaintenanceReminders,
} from '@/modules/records/service';
import { getSessionUser } from '@/server/auth';
import { isAppError } from '@/lib/errors';
import type { GuideView } from '../../types';

export type FinishPanelProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

function eventText(data: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return '';
}

function uniqueStrings(values: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const text = value.trim();
    if (!text || seen.has(text.toLowerCase())) {
      continue;
    }
    seen.add(text.toLowerCase());
    out.push(text);
  }
  return out;
}

export async function FinishPanel({
  project,
  guide,
  stepKey,
}: FinishPanelProps): Promise<ReactNode> {
  void stepKey;
  if (
    project.status !== 'active' &&
    project.status !== 'paused' &&
    project.status !== 'completed' &&
    project.status !== 'abandoned'
  ) {
    return null;
  }
  let user;
  try {
    user = await getSessionUser();
  } catch {
    return null;
  }
  if (!user) {
    return null;
  }

  let activeGuide: GuideView | null = null;
  try {
    activeGuide = await getActiveGuide(user.id, project.id);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      return null;
    }
    return null;
  }
  if (!activeGuide || activeGuide.id !== guide.id) {
    return null;
  }

  const [progress, checklist, events, record, reminders, photoRoles, riskLevel] =
    await Promise.all([
      getProgress(project.id, { userId: user.id, guideId: guide.id }).catch(
        () => null,
      ),
      getChecklist(project.id, { userId: user.id }).catch(() => []),
      listEvents(user.id, project.id).catch(() => []),
      getRecord(user.id, project.id).catch(() => null),
      listMaintenanceReminders(user.id, project.id).catch(() => []),
      getProjectPhotoRoles(user.id, project.id).catch(
        (): Record<string, PhotoRole> => ({}),
      ),
      // An unknown level asks for every final check.
      getRiskLevelNow(project.id).catch((): RiskLevel => 'high'),
    ]);

  const finalCheck = guide.content.finalCheck;
  const checklistItems = finalCheck.checklist.map((item, index) => ({
    key: item.key || `item-${index}`,
    text: item.text,
  }));

  const checkedTools = new Set(
    checklist
      .filter((item) => item.kind === 'tool' && item.checked)
      .map((item) => item.itemKey),
  );
  const checkedMaterials = new Set(
    checklist
      .filter((item) => item.kind === 'material' && item.checked)
      .map((item) => item.itemKey),
  );
  const toolList =
    checkedTools.size > 0
      ? guide.content.tools.filter((tool) => checkedTools.has(tool.key))
      : guide.content.tools;
  const materialList =
    checkedMaterials.size > 0
      ? guide.content.materials.filter((material) =>
          checkedMaterials.has(material.key),
        )
      : guide.content.materials;

  const problemEvents = events
    .filter((event) => event.type === 'problem')
    .map((event) =>
      eventText(event.data, [
        'text',
        'problem',
        'symptom',
        'sign',
        'description',
      ]),
    )
    .filter((text) => text.length > 0);
  const stepNotes =
    progress?.steps
      .map((step) => step.note?.trim() ?? '')
      .filter((note) => note.length > 0) ?? [];
  const defaultProblems = uniqueStrings([...problemEvents, ...stepNotes]);
  const existingSummary = record?.summary ?? null;

  const photos: FinishPhoto[] = project.uploads
    .filter((upload) => upload.kind === 'image')
    .map((upload) => ({
      id: upload.id,
      name: upload.originalName,
      url: upload.url,
      thumbUrl: upload.thumbUrl,
      role:
        photoRoles[upload.id] ??
        existingSummary?.photoRoles?.[upload.id] ??
        null,
    }));

  return (
    <FinishClient
      projectId={project.id}
      locale={user.locale}
      riskLevel={riskLevel ?? guide.riskLevel}
      checklistItems={checklistItems}
      tests={finalCheck.tests}
      expected={finalCheck.expected}
      wrongSigns={finalCheck.wrongSigns}
      maintenance={finalCheck.maintenance}
      professionalInspection={finalCheck.professionalInspection ?? null}
      defaultProblems={defaultProblems}
      defaultPartsUsed={materialList.map((material) => material.name)}
      defaultToolsUsed={toolList.map((tool) => tool.name)}
      photos={photos}
      reminders={reminders}
      existingRecord={existingSummary}
      isEnded={project.status === 'completed' || project.status === 'abandoned'}
    />
  );
}

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resetEnvForTests } from '@/lib/env';
import { listFacts } from '@/modules/claims/facts';
import { getConfirmedProduct, getIdentificationProjectState } from '@/modules/identification/service';
import { maskResultPersonalData } from '@/modules/identification/normalize';
import { listProjectDocuments, listUserDocuments } from '@/modules/documents/service';
import { getActiveGuide } from '@/modules/guides/compose';
import { getGuideState } from '@/modules/guides/service';
import { getProgress } from '@/modules/guides/progress';
import {
  getLatestManualSearch,
  getUsableDocuments,
  listMatchingOwnDocuments,
} from '@/modules/manual-search/service';
import { getProject, listEvents } from '@/modules/projects/service';
import {
  getProjectPhotoRoles,
  getRecord,
  listMaintenanceReminders,
} from '@/modules/records/service';
import { assessRisk, getRisk } from '@/modules/safety/service';
import { getProjectConversation } from '@/modules/assistant/service';
import { seedHardeningData } from '../e2e/hardening-seed';

describe('debug seeded project page services', () => {
  it('reports which service throws', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-debug-seed-'));
    try {
      const seeds = await seedHardeningData(dir);
      const userId = seeds.userId;
      const projectId = seeds.projectId;
      const errors: Record<string, string> = {};
      const capture = async (name: string, fn: () => Promise<unknown>) => {
        try {
          await fn();
        } catch (error) {
          errors[name] =
            error instanceof Error
              ? `${error.name}: ${error.message}\n${error.stack ?? ''}`
              : String(error);
        }
      };
      await capture('getProject', () => getProject(userId, projectId));
      await capture('listEvents', () => listEvents(userId, projectId));
      await capture('getConfirmedProduct', () => getConfirmedProduct(userId, projectId));
      await capture('listProjectDocuments', () =>
        listProjectDocuments(projectId, { userId }),
      );
      await capture('listUserDocuments', () => listUserDocuments(userId));
      await capture('listFacts', () => listFacts(projectId));
      await capture('listMatchingOwnDocuments', () =>
        listMatchingOwnDocuments(userId, projectId),
      );
      await capture('getLatestManualSearch', () =>
        getLatestManualSearch(userId, projectId),
      );
      const manualSearch = await getLatestManualSearch(userId, projectId);
      expect(manualSearch?.answer.suggestionsHtml.length ?? 0).toBeGreaterThan(0);
      const idState = await getIdentificationProjectState(userId, projectId, {
        locale: 'en',
      });
      if (idState.latest) {
        expect(maskResultPersonalData(idState.latest.result).itemType).toBeTruthy();
      }
      await capture('getUsableDocuments', () => getUsableDocuments(projectId));
      await capture('getGuideState', () => getGuideState(userId, projectId));
      await capture('getActiveGuide', () => getActiveGuide(userId, projectId));
      await capture('getProgress', () =>
        getProgress(projectId, { userId, guideId: seeds.guideId }),
      );
      await capture('getIdentificationProjectState', () =>
        getIdentificationProjectState(userId, projectId, { locale: 'en' }),
      );
      await capture('getRisk', () => getRisk(projectId));
      await capture('assessRisk', async () => {
        const project = await getProject(userId, projectId);
        return assessRisk(project, null, null);
      });
      await capture('getProjectConversation', () =>
        getProjectConversation(userId, projectId),
      );
      await capture('getRecord', () => getRecord(userId, projectId));
      await capture('getProjectPhotoRoles', () =>
        getProjectPhotoRoles(userId, projectId),
      );
      await capture('listMaintenanceReminders', () =>
        listMaintenanceReminders(userId, projectId),
      );
      console.log(JSON.stringify(errors, null, 2));
      expect(errors).toEqual({});
    } finally {
      resetEnvForTests();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);
});

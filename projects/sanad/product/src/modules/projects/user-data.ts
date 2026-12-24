import 'server-only';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { registerUserData } from '@/modules/accounts/export-registry';
import { getAssistantMessageRateLimitKey } from '@/modules/assistant/service';
import { getIdentificationRateLimitKey } from '@/modules/identification/service';
import { getSafetyAssessRateLimitKey } from '@/modules/safety/service';
import { getVisualIllustrationRateLimitKey } from '@/modules/visuals/service';
import { exportUserProjects, getProjectSuggestRateLimitKey } from './service';

// Projects and their events cascade on account deletion through the user_id
// foreign keys; this hook removes the rate-limit keys owned by the project
// workflows and adds the user's projects to the account export bundle.
registerUserData({
  key: 'projects',
  export: (userId, db) => exportUserProjects(userId, { db }),
  deleteFiles: (userId, db) =>
    deleteRateLimitKeys(
      [
        getAssistantMessageRateLimitKey(userId),
        getIdentificationRateLimitKey(userId),
        getProjectSuggestRateLimitKey(userId),
        getSafetyAssessRateLimitKey(userId),
        getVisualIllustrationRateLimitKey(userId),
      ],
      db,
    ),
});

import type { BadgeTone } from '@/components/ui';
import type { ProjectStatus } from '@/db/schema';

export const PROJECT_STATUS_TONES: Record<ProjectStatus, BadgeTone> = {
  draft: 'neutral',
  identifying: 'info',
  ready: 'primary',
  active: 'success',
  paused: 'warning',
  completed: 'success',
  abandoned: 'neutral',
};

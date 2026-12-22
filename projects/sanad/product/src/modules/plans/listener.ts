import 'server-only';
import { onJobFailed } from '@/server/jobs';
import { refundJobCharges } from './usage';

type GlobalWithPlanListener = typeof globalThis & {
  __sanadPlansJobListenerRegistered__?: boolean;
};

export function ensurePlanJobListener(): void {
  const store = globalThis as GlobalWithPlanListener;
  if (store.__sanadPlansJobListenerRegistered__) {
    return;
  }
  store.__sanadPlansJobListenerRegistered__ = true;
  onJobFailed(async (jobId) => {
    await refundJobCharges(jobId);
  });
}

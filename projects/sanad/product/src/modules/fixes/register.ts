import 'server-only';
import { guideReadyListeners, guideReuseProviders } from '@/modules/guides/reuse';
import { completionListeners } from '@/modules/records/service';
import { registerFixCaptureJobs, onFixGuideReady } from './capture';
import { fixReuseProvider } from './find';
import { registerFixOutcomeListener } from './outcomes';

type GlobalWithFixRegister = typeof globalThis & {
  __sanadFixRegisterRetryScheduled__?: boolean;
};

function attemptRegister(scheduleRetry: boolean): void {
  try {
    if (
      !guideReuseProviders.some(
        (provider) => provider.key === fixReuseProvider.key,
      )
    ) {
      guideReuseProviders.push(fixReuseProvider);
    }
    if (!guideReadyListeners.includes(onFixGuideReady)) {
      guideReadyListeners.push(onFixGuideReady);
    }
    registerFixOutcomeListener(completionListeners);
    registerFixCaptureJobs();
  } catch {
    if (!scheduleRetry) {
      return;
    }
    // Service modules can still be in a module cycle during browser/Node
    // module evaluation. Retry once after the graph finishes.
    const store = globalThis as GlobalWithFixRegister;
    if (!store.__sanadFixRegisterRetryScheduled__) {
      store.__sanadFixRegisterRetryScheduled__ = true;
      queueMicrotask(() => {
        store.__sanadFixRegisterRetryScheduled__ = false;
        attemptRegister(false);
      });
    }
  }
}

/**
 * Registers the shared fix library with the guide engine and records
 * completion hooks. Safe to call more than once and from tests that clear the
 * hook arrays between cases.
 */
export function registerFixLibrary(): void {
  attemptRegister(true);
}

export {
  setFixJobDepsForTests,
  setFixesJobDepsForTests,
  setFixLibraryJobDepsForTests,
} from './capture';

export default registerFixLibrary;

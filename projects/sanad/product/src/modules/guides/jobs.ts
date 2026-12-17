import 'server-only';
import { registerGuideJobs } from './service';

registerGuideJobs();

export {
  generateGuide,
  registerGuideJobs,
  runGuideGeneration,
  runGuideJob,
  setGuideJobDepsForTests,
} from './service';

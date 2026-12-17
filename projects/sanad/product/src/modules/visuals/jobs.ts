import 'server-only';
import { registerVisualJobs } from './service';

registerVisualJobs();

export {
  getGuideVisuals,
  getStepVisuals,
  hidePhotoMark,
  listProjectVisuals,
  registerVisualJobs,
  requestAllStepVisuals,
  requestIllustration,
  requestToolPicture,
  requestVisualsPlan,
  runIllustrateJob,
  runVisualPlanJob,
  runVisualsIllustrateJob,
  runVisualsPlanJob,
  setVisualsJobDepsForTests,
} from './service';

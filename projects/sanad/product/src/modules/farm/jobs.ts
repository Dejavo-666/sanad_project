import 'server-only';
import { registerFarmJobs } from './service';

registerFarmJobs();

export {
  generateFarmPlan,
  registerFarmJobs,
  requestFarmPlan,
  runFarmPlanJob,
  setFarmJobDepsForTests,
} from './service';

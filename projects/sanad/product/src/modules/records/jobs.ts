import 'server-only';
import { registerRecordJobs } from './service';

registerRecordJobs();

export {
  registerRecordJobs,
  runRecordSummaryJob,
  setRecordsJobDepsForTests,
} from './service';

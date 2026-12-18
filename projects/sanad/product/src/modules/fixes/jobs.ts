import 'server-only';
import { registerFixCaptureJobs } from './capture';
import { registerFixLibrary } from './register';

registerFixCaptureJobs();
registerFixLibrary();

export {
  captureFix,
  captureFixFromGuide,
  captureGuideFix,
  enqueueFixCapture,
  onFixGuideReady,
  recordFixReuse,
  registerFixCaptureJobs,
  registerFixJobs,
  runFixCapture,
  runFixCaptureJob,
  setFixJobDepsForTests,
  setFixesJobDepsForTests,
  setFixLibraryJobDepsForTests,
} from './capture';

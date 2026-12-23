import 'server-only';

export * from './types';
export {
  runQuickRules,
  decide,
  hasQuickHit,
  evaluateModeration,
  extractEmails,
  extractPhones,
  extractLinks,
  hasRepeatedWord,
} from './policy';
export {
  communityPolicySchema,
  getCommunityPolicy,
  getCommunityPolicyVersion,
  getCommunityPolicySections,
  COMMUNITY_POLICY_VERSION,
  POLICY_SECTION_IDS,
} from './policy-content';
export {
  assertNotSuspended,
  assertRulesAccepted,
  requireRulesAccepted,
  recentTextsForUser,
  postTextForModeration,
  getProjectRiskLevel,
  resolveModerationDb,
} from './db';
export {
  runModerationJob,
  runModerationCheck,
  queueModeration,
  registerModerationJob,
  ensureCheckingCase,
  moderationJobPayloadSchema,
} from './job';
export type {
  ModerationJobOptions,
  ModerationJobPayload,
  ModerationJobResult,
} from './job';
export {
  afterReport,
  isLessonHeld,
  getLessonHoldCase,
} from './reports';
export type {
  AfterReportOptions,
  ReportHoldTargetType,
} from './reports';
export {
  editPost,
  editComment,
} from './edit';
export type { EditServiceOptions } from './edit';
export {
  acceptCommunityRules,
  getRulesAcceptance,
  requestReview,
  listUserNotices,
  markNoticeSeen,
} from './author';
export type { AuthorServiceOptions } from './author';
export {
  verifyPost,
  unverifyPost,
} from './verify';
export type { VerifyActor, VerifyServiceOptions } from './verify';
export {
  listModerationCases,
} from './queue';
export type { QueueViewer } from './queue';
export {
  decideModerationCase,
  validateDecisionInput,
  getReviewerDefaultLocaleReason,
} from './decision';
export type {
  DecisionActor,
  DecisionInput,
  DecisionServiceOptions,
  DecisionResult,
} from './decision';
export {
  moderatePostDirect,
} from './decision-direct';
export type { ModeratePostOptions } from './decision-direct';
export {
  computeVerifiedHash,
  canonicalVerificationPayload,
  isVerifiedHashValid,
} from './verify-hash';
export type { VerifiablePostFields } from './verify-hash';
export {
  setSharingSuspendedUntil,
  pauseUserSharing,
  resumeUserSharing,
  SHARING_PAUSE_DAYS,
} from './sharing';

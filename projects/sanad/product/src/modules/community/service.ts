import 'server-only';

export { buildShareSnapshot } from './share';
export type { ShareSourceFact, ShareSourceInput } from './share';
export {
  loadShareSource,
  buildProjectSnapshot,
} from './share-data';
export type { LoadedShareSource, SharePhotoSource } from './share-data';
export {
  canView,
  visiblePostsWhere,
  visibleCommentsWhere,
  isBlockedBetween,
  hasBlocked,
  followExists,
} from './feed';
export type { ViewablePost, CanViewOptions } from './feed';
export {
  createProfile,
  updateProfile,
  saveProfile,
  getOwnProfile,
  getCommunitySetupState,
  getProfileByHandle,
  getProfileByUserId,
  getProfileRelation,
  requireCommunityProfile,
  requireProfile,
  resolveProfileHandle,
  getViewerRole,
  getProfileRequiredError,
} from './profile';
export type {
  ProfileServiceOptions,
  ProfileCreateInput,
  ProfileUpdateInput,
  CommunitySetupState,
} from './profile';
export {
  previewShare,
  previewPost,
  createPost,
} from './post-create';
export type { CommunityServiceOptions } from './post-create';
export {
  getPostDetail,
  listFeed,
  getFeed,
  listPublishedPosts,
  getPostForModeration,
} from './post-read';
export {
  listProfilePosts,
  listHomePosts,
  listOwnProjectPosts,
  listFollowingIds,
} from './post-extra';
export type { PostReadOptions } from './post-read';
export { publishPost, deletePost } from './post-admin';
export type { CommunityActor, PostAdminOptions } from './post-admin';
export {
  createComment,
  deleteComment,
  listComments,
} from './comments';
export type { CommentInput, CommentServiceOptions } from './comments';
export {
  setReaction,
  likePost,
  unlikePost,
  addBookmark,
  removeBookmark,
  listBookmarkedPosts,
  listSavedPosts,
} from './reactions';
export type { InteractionOptions } from './reactions';
export {
  followUser,
  unfollowUser,
  blockUser,
  unblockUser,
  reportContent,
  getActivityCount,
  listActivity,
  markActivitySeen,
} from './social';
export type {
  SocialServiceOptions,
  SocialTarget,
  ReportContentInput,
  ReportContentView,
} from './social';
export {
  onPostSubmitted,
  onCommentSubmitted,
  runPostSubmittedHooks,
  runCommentSubmittedHooks,
} from './hooks';
export type { PostSubmittedHook, CommentSubmittedHook } from './hooks';
export {
  editPost,
  editComment,
  acceptCommunityRules,
  requestReview,
  listUserNotices,
  markNoticeSeen,
  afterReport,
  isLessonHeld,
} from '@/modules/moderation/service';
export type { EditPostInput, EditCommentInput } from '@/modules/moderation/types';
export { uploadCommunityVideo } from './video';
export type { CommunityVideoUploadResult } from './video';
export {
  parseVideoDuration,
  validateVideoDuration,
  parseMp4DurationSeconds,
  parseWebmDurationSeconds,
} from './video-duration';
export { exportCommunityUserData } from './user-data';
export * from './types';
export * from './schemas';

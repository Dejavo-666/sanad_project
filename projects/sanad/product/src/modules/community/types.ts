// Pure community types, validation and presentation shapes; shared by server and browser.
import type {
  LocaleCode,
  PostAudience,
  PostKind,
  PostStatus,
  ProfileVisibility,
  TrustLevel,
} from '@/db/schema';
import type {
  AuthorModerationInfo,
  ModerationReason,
} from '@/modules/moderation/types';

export type {
  PostAudience,
  PostKind,
  PostStatus,
  ProfileVisibility,
} from '@/db/schema';

export const COMMUNITY_POST_KINDS: readonly PostKind[] = [
  'project',
  'video',
  'tip',
  'progress',
];

export const COMMUNITY_POST_STATUSES: readonly PostStatus[] = [
  'pending',
  'published',
  'limited',
  'rejected',
  'removed',
];

export const POST_AUDIENCES: readonly PostAudience[] = ['everyone', 'followers'];

export const PROFILE_VISIBILITIES: readonly ProfileVisibility[] = [
  'everyone',
  'followers',
  'nobody',
];

export const REPORT_REASONS = [
  'unsafe',
  'wrong',
  'privacy',
  'rude',
  'spam',
  'copyright',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const MODERATION_OUTCOMES = ['published', 'rejected', 'removed'] as const;
export type ModerationOutcome = (typeof MODERATION_OUTCOMES)[number];

export const MAX_POST_TITLE_CHARS = 200;
export const MAX_POST_BODY_CHARS = 5000;
export const MAX_COMMENT_CHARS = 1000;
export const MAX_DISPLAY_NAME_CHARS = 80;
export const MAX_BIO_CHARS = 500;
export const MAX_HANDLE_CHARS = 20;
export const POSTS_PER_DAY = 10;
export const COMMENTS_PER_DAY = 60;
export const MAX_FOLLOWS = 200;
export const MAX_VIDEO_SECONDS = 60;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MIN_VIDEO_DESCRIPTION_CHARS = 10;
export const MAX_VIDEO_DESCRIPTION_CHARS = 1000;
export const POST_PAGE_SIZE = 20;
export const POST_RATE_LIMIT_KEY_PREFIX = 'community-post:';
export const COMMENT_RATE_LIMIT_KEY_PREFIX = 'community-comment:';

export const RESERVED_HANDLES = [
  'admin',
  'administrator',
  'sanad',
  'support',
  'help',
  'moderator',
  'mod',
  'staff',
  'system',
  'root',
  'api',
  'community',
  'new',
  'settings',
  'saved',
  'profile',
  'u',
  'me',
  'null',
  'undefined',
  'everyone',
  'followers',
  'nobody',
] as const;

const HANDLE_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,18}[a-z0-9])$/;
const RESERVED_SET = new Set<string>(RESERVED_HANDLES);

export type HandleValidation =
  | { ok: true; handle: string }
  | { ok: false; reason: 'invalid' | 'reserved' };

export function validateHandle(raw: string): HandleValidation {
  const handle = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (
    !HANDLE_REGEX.test(handle) ||
    handle.includes('--') ||
    handle.length > MAX_HANDLE_CHARS
  ) {
    return { ok: false, reason: 'invalid' };
  }
  if (RESERVED_SET.has(handle)) {
    return { ok: false, reason: 'reserved' };
  }
  return { ok: true, handle };
}

export function normalizeHandle(raw: string): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

export function isReservedHandle(raw: string): boolean {
  return RESERVED_SET.has(normalizeHandle(raw));
}

export type ShareOutcome =
  | 'solved'
  | 'partly'
  | 'not_solved'
  | 'handed_to_professional'
  | 'running';

export const SHARE_OUTCOMES: readonly ShareOutcome[] = [
  'solved',
  'partly',
  'not_solved',
  'handed_to_professional',
  'running',
];

export type ShareChoices = {
  description?: boolean;
  beforePhotos?: boolean;
  afterPhotos?: boolean;
  steps?: boolean;
  tools?: boolean;
  problems?: boolean;
  notes?: boolean;
  product?: boolean;
  facts?: boolean;
};

export type SharePhotoRef = { position: number };
export type ShareStep = { title: string; note: string | null };
export type ShareTool = {
  name: string;
  spec: string | null;
  quantity: string | null;
};
export type ShareProblem = {
  problem: string | null;
  cause: string | null;
  solution: string | null;
};
export type ShareFact = {
  value: string;
  page: number | null;
  pages: number | null;
  document: string;
  trust: TrustLevel;
};

export type ShareSnapshot = {
  title: string;
  outcome: ShareOutcome;
  description?: string | null;
  beforePhotos?: SharePhotoRef[];
  afterPhotos?: SharePhotoRef[];
  steps?: ShareStep[];
  tools?: ShareTool[];
  problems?: ShareProblem[];
  notes?: string | null;
  product?: string | null;
  facts?: ShareFact[];
};

export type CommunityProfileDto = {
  handle: string;
  displayName: string;
  bio: string | null;
  followersCount: number;
  visibility?: ProfileVisibility;
};

export type ProfileRelation = {
  isSelf: boolean;
  isFollowing: boolean;
  isBlocked: boolean;
  visible: boolean;
};

export type CommunityAuthor = {
  handle: string;
  displayName: string;
};

export type CommunityMediaView = {
  id: string;
  role: 'before' | 'after' | 'video' | 'poster';
  position: number;
  url: string;
  thumbUrl: string | null;
  mime: string;
  width: number | null;
  height: number | null;
};

export type PostSectionKey =
  | 'result'
  | 'description'
  | 'beforePhotos'
  | 'afterPhotos'
  | 'steps'
  | 'tools'
  | 'problems'
  | 'notes'
  | 'product'
  | 'facts'
  | 'video';

export type PostSection = { key: PostSectionKey };

export type CommunityPostCardView = {
  id: string;
  kind: PostKind;
  title: string;
  snippet: string;
  author: CommunityAuthor;
  categorySlug: string | null;
  locale: LocaleCode;
  status: PostStatus;
  trust: TrustLevel;
  createdAt: string;
  publishedAt: string | null;
  likeCount: number;
  commentCount: number;
  liked: boolean;
  bookmarked: boolean;
  followingAuthor: boolean;
  media: CommunityMediaView[];
  verified?: boolean;
  authorStatus?: AuthorModerationInfo['status'];
  moderation?: AuthorModerationInfo | null;
};

export type CommunityCommentView = {
  id: string;
  postId: string;
  parentCommentId: string | null;
  body: string;
  status: string;
  limited?: boolean;
  author: CommunityAuthor;
  createdAt: string;
  canDelete: boolean;
  replies: CommunityCommentView[];
  moderation?: AuthorModerationInfo | null;
};

export type { AuthorModerationInfo, ModerationReason };

export type TimelineEntry = {
  id: string;
  kind: PostKind;
  title: string;
  body: string;
  status: PostStatus;
  outcome: ShareOutcome | null;
  createdAt: string;
  publishedAt: string | null;
};

export type CommunityPostDetailView = CommunityPostCardView & {
  body: string;
  share: ShareSnapshot;
  videoDescription: string | null;
  sections: PostSection[];
  timeline: TimelineEntry[];
  comments: CommunityCommentView[];
  isOwner: boolean;
  canModerate: boolean;
  canVerify?: boolean;
  verified?: boolean;
  version?: number;
  moderation?: AuthorModerationInfo | null;
  reviewRequestedAt?: string | null;
  projectId?: string | null;
};

export type FeedTab = 'newest' | 'following' | 'pending' | 'activity';

export type ActivityItem = {
  id: string;
  type: 'comment' | 'reply' | 'follow';
  actor: CommunityAuthor;
  postId: string | null;
  postTitle: string | null;
  createdAt: string;
};

export type FeedResult = {
  items: CommunityPostCardView[];
  nextCursor: string | null;
  activity?: ActivityItem[];
};



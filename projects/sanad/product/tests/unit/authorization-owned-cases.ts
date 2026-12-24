import type { OwnershipFixture } from './authorization-fixtures';

export type OwnedRouteCase = {
  file: string;
  method: string;
  params: Record<string, string>;
  body?: unknown;
};

/**
 * Every route/file method with `owner` access, named with the shared fixture
 * entity it needs. The authorization test compares this table with the access
 * table so a new owned route cannot be added without a case.
 */
export const OWNED_ROUTE_FIXTURES: Record<string, Record<string, string>> = {
  'community/comments/[id]/route.ts': { DELETE: 'comment', PATCH: 'comment' },
  'community/posts/[id]/route.ts': { DELETE: 'post', PATCH: 'post' },
  'conversations/[id]/messages/route.ts': { POST: 'conversation' },
  'conversations/[id]/project/route.ts': { POST: 'conversation' },
  'conversations/[id]/retry/route.ts': { POST: 'conversation' },
  'conversations/[id]/route.ts': {
    DELETE: 'conversation',
    GET: 'conversation',
    PATCH: 'conversation',
  },
  'documents/[id]/file/route.ts': { GET: 'document' },
  'documents/[id]/route.ts': {
    DELETE: 'document',
    GET: 'document',
    PATCH: 'document',
  },
  'jobs/[id]/route.ts': { GET: 'job' },
  'moderation/notices/[id]/seen/route.ts': { POST: 'notice' },
  'plans/group/invites/[id]/route.ts': { DELETE: 'invite' },
  'plans/group/members/[id]/route.ts': { DELETE: 'member' },
  'practical/[id]/submissions/[submissionId]/route.ts': {
    GET: 'submission',
  },
  'projects/[id]/assistant/route.ts': { GET: 'project', POST: 'project' },
  'projects/[id]/checklist/route.ts': { GET: 'project', PUT: 'project' },
  'projects/[id]/complete/route.ts': { POST: 'project' },
  'projects/[id]/documents/route.ts': {
    DELETE: 'project',
    GET: 'project',
    POST: 'project',
  },
  'projects/[id]/events/route.ts': { GET: 'project', POST: 'project' },
  'projects/[id]/export/route.ts': { GET: 'project' },
  'projects/[id]/farm-design/route.ts': { GET: 'project', PUT: 'project' },
  'projects/[id]/farm-plan/route.ts': { POST: 'project' },
  'projects/[id]/guides/route.ts': { GET: 'project', POST: 'project' },
  'projects/[id]/identifications/[iid]/confirm/route.ts': {
    POST: 'identification',
  },
  'projects/[id]/identify/route.ts': { GET: 'project', POST: 'project' },
  'projects/[id]/maintenance/route.ts': { GET: 'project', PUT: 'project' },
  'projects/[id]/manual-search/route.ts': { GET: 'project', POST: 'project' },
  'projects/[id]/measurements/[mid]/route.ts': { DELETE: 'measurement' },
  'projects/[id]/measurements/route.ts': {
    DELETE: 'project',
    GET: 'project',
    POST: 'project',
  },
  'projects/[id]/photos/route.ts': { PATCH: 'project' },
  'projects/[id]/progress/route.ts': { GET: 'project', PUT: 'project' },
  'projects/[id]/record/route.ts': {
    DELETE: 'project',
    GET: 'project',
    PATCH: 'project',
  },
  'projects/[id]/risk/route.ts': {
    GET: 'project',
    PATCH: 'project',
    POST: 'project',
    PUT: 'project',
  },
  'projects/[id]/route.ts': {
    DELETE: 'project',
    GET: 'project',
    PATCH: 'project',
  },
  'projects/[id]/start-from/route.ts': { POST: 'project' },
  'projects/[id]/uploads/route.ts': { POST: 'project' },
  'projects/[id]/visuals/route.ts': {
    GET: 'project',
    PATCH: 'project',
    POST: 'project',
    PUT: 'project',
  },
  'uploads/[id]/route.ts': { DELETE: 'upload', GET: 'upload' },
  'uploads/[id]/thumb/route.ts': { GET: 'upload' },
};

export function buildOwnershipCases(
  fixture: OwnershipFixture,
): OwnedRouteCase[] {
  const project = { id: fixture.projectId };
  const conversation = { id: fixture.conversationId };
  const upload = { id: fixture.uploadId };

  return [
    {
      file: 'community/comments/[id]/route.ts',
      method: 'PATCH',
      params: { id: fixture.commentId },
      body: { body: 'Stolen comment' },
    },
    {
      file: 'community/comments/[id]/route.ts',
      method: 'DELETE',
      params: { id: fixture.commentId },
    },
    {
      file: 'community/posts/[id]/route.ts',
      method: 'PATCH',
      params: { id: fixture.postId },
      body: { title: 'Stolen post' },
    },
    {
      file: 'community/posts/[id]/route.ts',
      method: 'DELETE',
      params: { id: fixture.postId },
    },
    {
      file: 'conversations/[id]/messages/route.ts',
      method: 'POST',
      params: conversation,
      body: { text: 'Hello from another account', uploadIds: [] },
    },
    {
      file: 'conversations/[id]/project/route.ts',
      method: 'POST',
      params: conversation,
      body: { title: 'Stolen project' },
    },
    {
      file: 'conversations/[id]/retry/route.ts',
      method: 'POST',
      params: conversation,
      body: { messageId: fixture.messageId },
    },
    {
      file: 'conversations/[id]/route.ts',
      method: 'GET',
      params: conversation,
    },
    {
      file: 'conversations/[id]/route.ts',
      method: 'PATCH',
      params: conversation,
      body: { title: 'Stolen conversation' },
    },
    {
      file: 'conversations/[id]/route.ts',
      method: 'DELETE',
      params: conversation,
    },
    {
      file: 'documents/[id]/file/route.ts',
      method: 'GET',
      params: { id: fixture.documentId },
    },
    {
      file: 'documents/[id]/route.ts',
      method: 'GET',
      params: { id: fixture.documentId },
    },
    {
      file: 'documents/[id]/route.ts',
      method: 'PATCH',
      params: { id: fixture.documentId },
      body: { title: 'Stolen title' },
    },
    {
      file: 'documents/[id]/route.ts',
      method: 'DELETE',
      params: { id: fixture.documentId },
    },
    {
      file: 'jobs/[id]/route.ts',
      method: 'GET',
      params: { id: fixture.jobId },
    },
    {
      file: 'moderation/notices/[id]/seen/route.ts',
      method: 'POST',
      params: { id: fixture.noticeId },
    },
    {
      file: 'plans/group/invites/[id]/route.ts',
      method: 'DELETE',
      params: { id: fixture.inviteId },
    },
    {
      file: 'plans/group/members/[id]/route.ts',
      method: 'DELETE',
      params: { id: fixture.userA },
    },
    {
      file: 'practical/[id]/submissions/[submissionId]/route.ts',
      method: 'GET',
      params: {
        id: fixture.practicalTaskId,
        submissionId: fixture.submissionId,
      },
    },
    {
      file: 'projects/[id]/assistant/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/assistant/route.ts',
      method: 'POST',
      params: project,
      body: { text: 'Hello from another account', uploadIds: [] },
    },
    {
      file: 'projects/[id]/checklist/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/checklist/route.ts',
      method: 'PUT',
      params: project,
      body: { kind: 'tool', itemKey: 'screwdriver', checked: true },
    },
    {
      file: 'projects/[id]/complete/route.ts',
      method: 'POST',
      params: project,
      body: { outcome: 'solved' },
    },
    {
      file: 'projects/[id]/documents/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/documents/route.ts',
      method: 'POST',
      params: project,
      body: { documentId: fixture.documentId },
    },
    {
      file: 'projects/[id]/documents/route.ts',
      method: 'DELETE',
      params: project,
      body: { documentId: fixture.documentId },
    },
    {
      file: 'projects/[id]/events/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/events/route.ts',
      method: 'POST',
      params: project,
      body: {
        type: 'stopped',
        guideId: fixture.guideId,
        stepKey: 'step_1',
      },
    },
    {
      file: 'projects/[id]/export/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/farm-design/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/farm-design/route.ts',
      method: 'PUT',
      params: project,
      body: { inputs: {} },
    },
    {
      file: 'projects/[id]/farm-plan/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/guides/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/guides/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/identifications/[iid]/confirm/route.ts',
      method: 'POST',
      params: { id: fixture.projectId, iid: fixture.identificationId },
      body: {},
    },
    {
      file: 'projects/[id]/identify/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/identify/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/maintenance/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/maintenance/route.ts',
      method: 'PUT',
      params: project,
      body: {
        itemKey: 'filter',
        text: 'Clean or replace the filter.',
        dueDate: '2026-12-31',
      },
    },
    {
      file: 'projects/[id]/manual-search/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/manual-search/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/measurements/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/measurements/route.ts',
      method: 'POST',
      params: project,
      body: { name: 'Width', value: 10, unit: 'cm' },
    },
    {
      file: 'projects/[id]/measurements/route.ts',
      method: 'DELETE',
      params: project,
      body: { id: fixture.measurementId },
    },
    {
      file: 'projects/[id]/measurements/[mid]/route.ts',
      method: 'DELETE',
      params: { id: fixture.projectId, mid: fixture.measurementId },
    },
    {
      file: 'projects/[id]/photos/route.ts',
      method: 'PATCH',
      params: project,
      body: { uploadId: fixture.uploadId, role: 'after' },
    },
    {
      file: 'projects/[id]/progress/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/progress/route.ts',
      method: 'PUT',
      params: project,
      body: {
        guideId: fixture.guideId,
        stepKey: 'step_1',
        status: 'done',
      },
    },
    {
      file: 'projects/[id]/record/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/record/route.ts',
      method: 'PATCH',
      params: project,
      body: { title: 'Stolen record' },
    },
    {
      file: 'projects/[id]/record/route.ts',
      method: 'DELETE',
      params: project,
    },
    {
      file: 'projects/[id]/risk/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/risk/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/risk/route.ts',
      method: 'PATCH',
      params: project,
      body: { itemKey: 'check-1', checked: true },
    },
    {
      file: 'projects/[id]/risk/route.ts',
      method: 'PUT',
      params: project,
      body: { itemKey: 'check-1', checked: true },
    },
    {
      file: 'projects/[id]/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/route.ts',
      method: 'PATCH',
      params: project,
      body: { title: 'Stolen project' },
    },
    {
      file: 'projects/[id]/route.ts',
      method: 'DELETE',
      params: project,
    },
    {
      file: 'projects/[id]/start-from/route.ts',
      method: 'POST',
      params: project,
      body: {},
    },
    {
      file: 'projects/[id]/uploads/route.ts',
      method: 'POST',
      params: project,
      body: { uploadIds: [fixture.uploadId] },
    },
    {
      file: 'projects/[id]/visuals/route.ts',
      method: 'GET',
      params: project,
    },
    {
      file: 'projects/[id]/visuals/route.ts',
      method: 'POST',
      params: project,
      body: { guideId: fixture.guideId, stepKey: 'step_1' },
    },
    {
      file: 'projects/[id]/visuals/route.ts',
      method: 'PATCH',
      params: project,
      body: { guideId: fixture.guideId, stepKey: 'step_1' },
    },
    {
      file: 'projects/[id]/visuals/route.ts',
      method: 'PUT',
      params: project,
      body: { guideId: fixture.guideId, stepKey: 'step_1' },
    },
    {
      file: 'uploads/[id]/route.ts',
      method: 'GET',
      params: upload,
    },
    {
      file: 'uploads/[id]/route.ts',
      method: 'DELETE',
      params: upload,
    },
    {
      file: 'uploads/[id]/thumb/route.ts',
      method: 'GET',
      params: upload,
    },
  ];
}

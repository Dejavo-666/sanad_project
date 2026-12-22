import type { Entitlements, UsageItem } from '../types';

export type LocalizedTextView = { en: string; ar: string };

export type GroupMemberProgressView = {
  id: string;
  displayName: string;
  finishedCourses: Array<{ title: LocalizedTextView; completedAt: string | null }>;
  approvedPracticalTasks: Array<{ title: LocalizedTextView; approvedAt: string | null }>;
};

export type GroupInviteView = {
  id: string;
  email: string;
  expiresAt: string;
  createdAt: string;
};

export type GroupPayloadView = {
  role: 'owner' | 'member' | null;
  organization: { id: string; name: string } | null;
  members: GroupMemberProgressView[];
  invites: GroupInviteView[];
  entitlements: Entitlements;
};

export type PlanCardView = {
  id: string;
  sort: number;
  price: null;
  limits: Record<string, number>;
  texts: {
    en: { name: string; description: string; forWhom: string };
    ar: { name: string; description: string; forWhom: string };
  };
};

export type PlansPagePayloadView = {
  entitlements: Entitlements;
  usage: UsageItem[];
  group: GroupPayloadView;
  plans: PlanCardView[];
};

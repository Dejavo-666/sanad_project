import type { UserRole } from '@/db/schema';

export type AdminUserRowView = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  planId: string;
  joinedAt: string;
  sharingPausedUntil: string | null;
  projectCount: number;
  conversationCount: number;
};

export type AdminUsersPageView = {
  items: AdminUserRowView[];
  total: number;
  page: number;
  pageSize: number;
  query: string;
};

export type AdminDomainView = {
  domain: string;
  manufacturer: string;
  note: string | null;
  addedAt: string | null;
};

export type PendingSourceView = {
  id: string;
  title: string;
  publisher: string | null;
  sourceUrl: string;
  models: string[];
  sourceType: string;
  createdAt: string;
};

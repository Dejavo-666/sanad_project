import 'server-only';
import type { Db } from '@/db/client';

export type UserDataHandler = {
  key: string;
  export: (userId: string, db?: Db) => Promise<unknown>;
  deleteFiles?: (userId: string, db?: Db) => Promise<void>;
};

export type UserDataExportBundle = {
  exportedAt: string;
  version: 1;
  data: Record<string, unknown>;
};

export const USER_DATA_AREAS = [
  'accounts',
  'uploads',
  'projects',
  'expert',
  'documents',
  'guides',
  'records',
  'farm',
  'academy',
  'skills',
  'regions',
  'community',
  'fixes',
  'search',
  'plans',
] as const;

const USER_DATA_LOADERS: readonly (() => Promise<unknown>)[] = [
  () => import('@/modules/accounts/user-data'),
  () => import('@/modules/uploads/user-data'),
  () => import('@/modules/projects/user-data'),
  () => import('@/modules/expert/user-data'),
  () => import('@/modules/documents/user-data'),
  () => import('@/modules/guides/user-data'),
  () => import('@/modules/records/user-data'),
  () => import('@/modules/farm/user-data'),
  () => import('@/modules/academy/user-data'),
  () => import('@/modules/skills/user-data'),
  () => import('@/modules/regions/user-data'),
  () => import('@/modules/community/user-data'),
  () => import('@/modules/fixes/user-data'),
  () => import('@/modules/search/user-data'),
  () => import('@/modules/plans/user-data'),
];

const handlers = new Map<string, UserDataHandler>();
let registrationPromise: Promise<void> | null = null;

export function registerUserData(handler: UserDataHandler): void {
  const key = handler.key.trim();
  if (key.length === 0) {
    throw new Error('registerUserData requires a non-empty key.');
  }
  handlers.set(key, { ...handler, key });
}

export async function ensureUserDataRegistered(): Promise<void> {
  if (!registrationPromise) {
    registrationPromise = Promise.all(
      USER_DATA_LOADERS.map((load) => load()),
    ).then(() => undefined);
  }
  await registrationPromise;
}

export async function getRegisteredUserDataHandlers(): Promise<
  UserDataHandler[]
> {
  await ensureUserDataRegistered();
  return Array.from(handlers.values());
}

export async function exportUserData(
  userId: string,
  db?: Db,
): Promise<UserDataExportBundle> {
  const registered = await getRegisteredUserDataHandlers();
  const data: Record<string, unknown> = {};

  for (const handler of registered) {
    data[handler.key] = await handler.export(userId, db);
  }

  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    data,
  };
}

export async function runDeleteUserFiles(
  userId: string,
  db?: Db,
): Promise<void> {
  const registered = await getRegisteredUserDataHandlers();
  for (const handler of registered) {
    if (handler.deleteFiles) {
      await handler.deleteFiles(userId, db);
    }
  }
}

export function unregisterUserDataForTests(key: string): void {
  handlers.delete(key);
}

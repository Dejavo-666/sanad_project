import type { Db } from '@/db/client';
import type { SessionUser } from '@/server/auth';
import type { Storage } from '@/server/storage';

export type CommunityRouteDeps = {
  db?: Db;
  storage?: Storage;
  getSession?: (req: Request) => Promise<SessionUser | null>;
  now?: Date;
};

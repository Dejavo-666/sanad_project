import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { getActivityCount } from '@/modules/community/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  const user = await requirePageUser({ allowUnonboarded: true });
  const communityActivityCount =
    user.profile.onboardedAt !== null ? await getActivityCount(user.id) : 0;

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      items={user.profile.onboardedAt ? undefined : []}
      showSearch={user.profile.onboardedAt !== null}
      communityActivityCount={communityActivityCount}
    >
      {children}
    </AppShell>
  );
}

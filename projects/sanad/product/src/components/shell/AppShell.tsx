import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { getBrandName } from '@/config/brand';
import { getNavItems, type NavItem, type NavItemKey } from '@/config/nav';
import { routing, type AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { BottomNav } from './BottomNav';
import { SideNav, type ShellUser } from './SideNav';
import { TestModeBanner } from './TestModeBanner';
import { TopBar } from './TopBar';

export type AppShellUser = ShellUser;

export type AppShellProps = {
  children: ReactNode;
  user?: AppShellUser | null;
  items?: readonly NavItem[];
  activeKey?: NavItemKey;
  showTestBanner?: boolean;
  showSearch?: boolean;
  communityActivityCount?: number;
};

export async function AppShell({
  children,
  user = null,
  items,
  activeKey,
  showTestBanner = false,
  showSearch,
  communityActivityCount = 0,
}: AppShellProps) {
  const rawLocale = await getLocale();
  const locale: AppLocale = hasLocale(routing.locales, rawLocale)
    ? rawLocale
    : routing.defaultLocale;
  const t = await getTranslations('nav');
  const brandName = getBrandName(locale);
  const navItems = items ?? getNavItems();
  const searchVisible = showSearch ?? navItems.length > 0;

  return (
    <div className="flex min-h-dvh flex-col bg-page text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-on-solid"
      >
        {t('skipToContent')}
      </a>

      <TestModeBanner forceShow={showTestBanner} />

      <div className="flex flex-1 flex-col lg:flex-row">
        <TopBar brandName={brandName} user={user} showSearch={searchVisible} />
        <SideNav
          brandName={brandName}
          items={navItems}
          activeKey={activeKey}
          user={user}
          showSearch={searchVisible}
          communityActivityCount={communityActivityCount}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            'min-w-0 flex-1 focus:outline-none print:pb-0',
            navItems.length > 0
              ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10'
              : 'pb-10',
          )}
        >
          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:p-0">
            {children}
          </div>
        </main>
      </div>

      <BottomNav
        items={navItems}
        activeKey={activeKey}
        communityActivityCount={communityActivityCount}
      />
    </div>
  );
}

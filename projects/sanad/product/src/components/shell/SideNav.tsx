'use client';

import type { ReactNode } from 'react';
import {
  Award,
  Bookmark,
  Compass,
  GraduationCap,
  House,
  MessageSquare,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { NavIconName, NavItem, NavItemKey } from '@/config/nav';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { SearchBox } from '@/modules/search/components/SearchBox';
import { LanguageSwitch } from './LanguageSwitch';

export type ShellUser = {
  id?: string;
  name: string;
  email?: string;
  role?: 'user' | 'reviewer' | 'admin';
};

export function renderNavIcon(icon: NavIconName, className?: string): ReactNode {
  const iconClass = cn('h-5 w-5 shrink-0', className);
  switch (icon) {
    case 'house':
      return <House aria-hidden="true" className={iconClass} />;
    case 'compass':
      return <Compass aria-hidden="true" className={iconClass} />;
    case 'message-square':
      return <MessageSquare aria-hidden="true" className={iconClass} />;
    case 'wrench':
      return <Wrench aria-hidden="true" className={iconClass} />;
    case 'graduation-cap':
      return <GraduationCap aria-hidden="true" className={iconClass} />;
    case 'users':
      return <Users aria-hidden="true" className={iconClass} />;
    case 'award':
      return <Award aria-hidden="true" className={iconClass} />;
    case 'bookmark':
      return <Bookmark aria-hidden="true" className={iconClass} />;
    case 'user':
      return <User aria-hidden="true" className={iconClass} />;
  }
}

export function resolveActiveNavKey(
  pathname: string,
  items: readonly NavItem[],
  explicitActiveKey?: NavItemKey,
): NavItemKey | null {
  if (explicitActiveKey) {
    return explicitActiveKey;
  }

  for (const item of items) {
    if (item.href === '/') {
      if (pathname === '/') {
        return item.key;
      }
      continue;
    }

    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
      return item.key;
    }
  }

  return null;
}

export type SideNavProps = {
  brandName: string;
  items: readonly NavItem[];
  activeKey?: NavItemKey;
  user?: ShellUser | null;
  showSearch?: boolean;
  communityActivityCount?: number;
};

export function SideNav({
  brandName,
  items,
  activeKey,
  user,
  showSearch = false,
  communityActivityCount = 0,
}: SideNavProps) {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tCommunity = useTranslations('community');
  const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);

  return (
    <div className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-e lg:border-line lg:bg-card print:hidden">
      <div className="sticky top-0 flex max-h-dvh flex-col">
        <div className="flex min-h-16 shrink-0 items-center border-b border-line px-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-control px-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
            >
              {brandName.slice(0, 1)}
            </span>
            <span>{brandName}</span>
          </Link>
        </div>

        {showSearch ? (
          <div className="flex shrink-0 border-b border-line p-3">
            <SearchBox variant="compact" testId="sidenav-search-input" />
          </div>
        ) : null}

        {items.length > 0 ? (
          <nav
            aria-label={t('primaryNavigation')}
            className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
          >
            <ul className="flex flex-col gap-1">
              {items.map((item) => {
                const isActive = item.key === resolvedActiveKey;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150',
                        isActive
                          ? 'bg-primary-soft text-primary'
                          : 'text-ink hover:bg-page hover:text-primary',
                      )}
                    >
                      {renderNavIcon(item.icon)}
                      <span className="min-w-0 flex-1 truncate">
                        {t(`items.${item.key}`)}
                      </span>
                      {item.key === 'community' && communityActivityCount > 0 ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
                            data-testid="community-activity-badge"
                          >
                            {communityActivityCount}
                          </span>
                          <span className="sr-only">
                            {tCommunity('activity.badge', {
                              count: communityActivityCount,
                            })}
                          </span>
                        </>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className="flex shrink-0 flex-col gap-3 border-t border-line p-4">
          {user ? (
            <div className="flex items-center gap-2.5 rounded-control bg-page px-3 py-2 text-start">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {user.name}
                </p>
                {user.email ? (
                  <p className="truncate text-xs text-muted">
                    <bdi dir="ltr">{user.email}</bdi>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
          <LanguageSwitch className="w-full" />
        </div>
      </div>
    </div>
  );
}

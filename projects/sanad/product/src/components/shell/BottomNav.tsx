'use client';

import { useState } from 'react';
import { Ellipsis } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { NavItem, NavItemKey } from '@/config/nav';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { MoreSheet } from './MoreSheet';
import { renderNavIcon, resolveActiveNavKey } from './SideNav';

export type BottomNavProps = {
  items: readonly NavItem[];
  activeKey?: NavItemKey;
  communityActivityCount?: number;
};

export function BottomNav({
  items,
  activeKey,
  communityActivityCount = 0,
}: BottomNavProps) {
  const pathname = usePathname();
  const t = useTranslations('nav');
  const tCommunity = useTranslations('community');
  const [moreOpen, setMoreOpen] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const primaryItems = items.filter((item) => item.phonePrimary);
  const moreItems = items.filter((item) => !item.phonePrimary);
  const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
  const isMoreActive = moreItems.some((item) => item.key === resolvedActiveKey);

  return (
    <>
      <nav
        aria-label={t('primaryNavigation')}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
      >
        <div className="mx-auto flex max-w-[1120px]">
          {primaryItems.map((item) => {
            const isActive = item.key === resolvedActiveKey;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 min-w-0 flex-auto flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[length:min(0.75rem,5.3vw)] font-medium transition-colors duration-150',
                  isActive
                    ? 'text-primary'
                    : 'text-muted hover:text-ink',
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
                    isActive && 'bg-primary-soft',
                  )}
                >
                  {renderNavIcon(item.icon, 'h-5 w-5')}
                </span>
                <span className="max-w-full break-words text-center leading-tight">
                  {t(`items.${item.key}`)}
                </span>
              </Link>
            );
          })}

          {moreItems.length > 0 ? (
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
              onClick={() => setMoreOpen(true)}
              className={cn(
                'flex min-h-14 min-w-0 flex-auto cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[length:min(0.75rem,5.3vw)] font-medium transition-colors duration-150',
                isMoreActive || moreOpen
                  ? 'text-primary'
                  : 'text-muted hover:text-ink',
              )}
            >
              <span
                className={cn(
                  'relative inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
                  (isMoreActive || moreOpen) && 'bg-primary-soft',
                )}
              >
                <Ellipsis aria-hidden="true" className="h-5 w-5" />
                {communityActivityCount > 0 ? (
                  <span
                    className="absolute -top-1 end-0 rounded-full bg-action px-1 text-[10px] font-semibold leading-4 text-on-solid"
                    data-testid="community-activity-badge-mobile"
                    aria-hidden="true"
                  >
                    {communityActivityCount}
                  </span>
                ) : null}
                {communityActivityCount > 0 ? (
                  <span className="sr-only">
                    {tCommunity('activity.badge', { count: communityActivityCount })}
                  </span>
                ) : null}
              </span>
              <span className="max-w-full break-words text-center leading-tight">
                {t('more')}
              </span>
            </button>
          ) : null}
        </div>
      </nav>

      {moreItems.length > 0 ? (
        <MoreSheet
          open={moreOpen}
          onClose={() => setMoreOpen(false)}
          items={moreItems}
          activeKey={resolvedActiveKey}
          communityActivityCount={communityActivityCount}
        />
      ) : null}
    </>
  );
}

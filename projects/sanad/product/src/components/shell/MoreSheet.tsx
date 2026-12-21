'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Sheet } from '@/components/ui/sheet';
import type { NavItem, NavItemKey } from '@/config/nav';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { renderNavIcon } from './SideNav';

export type MoreSheetProps = {
  open: boolean;
  onClose: () => void;
  items: readonly NavItem[];
  activeKey: NavItemKey | null;
  communityActivityCount?: number;
};

export function MoreSheet({
  open,
  onClose,
  items,
  activeKey,
  communityActivityCount = 0,
}: MoreSheetProps) {
  const t = useTranslations('nav');
  const tCommunity = useTranslations('community');

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('moreTitle')}
      description={t('moreDescription')}
      side="bottom"
    >
      <nav aria-label={t('moreNavigation')}>
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            const isActive = item.key === activeKey;
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={onClose}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-control px-3 py-2 text-base font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-ink hover:bg-page hover:text-primary',
                  )}
                >
                  {renderNavIcon(item.icon)}
                  <span className="flex-1 truncate">
                    {t(`items.${item.key}`)}
                  </span>
                  {item.key === 'community' && communityActivityCount > 0 ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="rounded-full bg-action px-1.5 py-0.5 text-[11px] font-semibold text-on-solid"
                        data-testid="community-activity-badge-more"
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
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted rtl:-scale-x-100"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Sheet>
  );
}

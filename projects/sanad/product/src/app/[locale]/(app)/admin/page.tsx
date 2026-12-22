import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Badge, Card, PageHeader } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getAdminOverview } from '@/modules/admin/overview';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminHubPageProps = { params: Promise<{ locale: string }> };

type CardKey =
  | 'moderation'
  | 'content'
  | 'reviews'
  | 'users'
  | 'usage'
  | 'regional'
  | 'pictures'
  | 'domains'
  | 'sources'
  | 'settings';

const ALL_CARDS: Array<{
  key: CardKey;
  href: string;
  adminOnly: boolean;
  countKey?: keyof Awaited<ReturnType<typeof getAdminOverview>>;
}> = [
  { key: 'moderation', href: '/moderation', adminOnly: false, countKey: 'moderationWaiting' },
  { key: 'content', href: '/admin/content', adminOnly: false, countKey: 'contentWaiting' },
  { key: 'reviews', href: '/review', adminOnly: false, countKey: 'reviewsWaiting' },
  { key: 'users', href: '/admin/users', adminOnly: true },
  { key: 'usage', href: '/admin/usage', adminOnly: true },
  { key: 'regional', href: '/admin/regional', adminOnly: true, countKey: 'regionalWaiting' },
  { key: 'pictures', href: '/admin/lesson-pictures', adminOnly: true },
  { key: 'domains', href: '/admin/domains', adminOnly: true, countKey: 'domainsCount' },
  { key: 'sources', href: '/admin/sources', adminOnly: true, countKey: 'sourcesWaiting' },
  { key: 'settings', href: '/admin/settings', adminOnly: true },
];

export default async function AdminHubPage({ params }: AdminHubPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
  const [t, overview] = await Promise.all([
    getTranslations('admin.hub'),
    getAdminOverview(),
  ]);
  const cards = ALL_CARDS.filter((card) => !card.adminOnly || user.role === 'admin');
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-hub-page">
      <PageHeader title={t('title')} description={t('description')} />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const count = card.countKey ? overview[card.countKey] : null;
          return (
            <li key={card.key}>
              <Link
                href={card.href}
                className="block h-full rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60"
                data-testid={`admin-card-${card.key}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    {t(`cards.${card.key}.title`)}
                  </h2>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 text-muted rtl:rotate-180" />
                </div>
                <p className="mt-1 text-sm text-muted">
                  {t(`cards.${card.key}.text`)}
                </p>
                {count !== null && count !== undefined && count > 0 ? (
                  <div className="mt-3">
                    <Badge tone="warning">{t('waiting', { count })}</Badge>
                  </div>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { AdminUsersClient } from '@/modules/admin/components/AdminUsersClient';
import { listAdminUsers } from '@/modules/admin/users';
import { loadPlanTexts } from '@/modules/plans/limits';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminUsersPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminUsersPage({ params, searchParams }: AdminUsersPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const query = await searchParams;
  const pageRaw = Number(first(query.page));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const [t, initial] = await Promise.all([
    getTranslations('admin'),
    listAdminUsers({ query: first(query.q) ?? '', page }),
  ]);
  const planTexts = loadPlanTexts(locale);
  const planNames = Object.fromEntries(
    Object.entries(planTexts.plans).map(([id, value]) => [id, value.name]),
  );
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader title={t('users.title')} description={t('users.roleHelp')} />
      <AdminUsersClient initial={initial} planNames={planNames} />
    </div>
  );
}

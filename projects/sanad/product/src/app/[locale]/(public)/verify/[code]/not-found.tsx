import { getTranslations } from 'next-intl/server';
import { DocumentTitle, LinkButton } from '@/components/ui';

export default async function VerifyNotFound() {
  const t = await getTranslations('skills.verify');
  return (
    <section
      className="flex w-full max-w-xl flex-col gap-3 rounded-card border border-line bg-card p-6 text-start sm:p-8"
      data-testid="verify-not-found"
    >
      <DocumentTitle parts={[t('notFoundTitle')]} />
      <h1 className="text-2xl font-semibold text-ink">
        {t('notFoundTitle')}
      </h1>
      <p className="text-base text-muted">{t('notFoundText')}</p>
      <div>
        <LinkButton href="/" variant="secondary" size="md">
          <span>{t('backHome')}</span>
        </LinkButton>
      </div>
    </section>
  );
}

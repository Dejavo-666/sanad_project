'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DocumentTitle,
} from '@/components/ui';
import { Link } from '@/i18n/navigation';

/** The frame of the password pages, which open without signing in. */
export function PublicCard({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children: ReactNode;
}) {
  const t = useTranslations('accounts');
  return (
    <Card padding="lg" className="w-full max-w-md">
      <DocumentTitle parts={[title]} />
      <CardHeader>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {text ? <p className="text-base text-muted">{text}</p> : null}
      </CardHeader>
      <CardContent className="mt-5">{children}</CardContent>
      <CardFooter className="text-sm">
        <Link
          href="/sign-in"
          className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          {t('forgotPassword.back')}
        </Link>
      </CardFooter>
    </Card>
  );
}

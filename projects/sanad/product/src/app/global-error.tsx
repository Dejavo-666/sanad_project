'use client';

import { useEffect } from 'react';
import arCommon from '../../messages/ar/common.json' with { type: 'json' };
import enCommon from '../../messages/en/common.json' with { type: 'json' };
import './globals.css';

type GlobalErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" dir="ltr">
      <head>
        <title>{`${enCommon.error.title} — ${arCommon.error.title}`}</title>
      </head>
      <body className="min-h-dvh bg-page text-ink antialiased">
        <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col items-center justify-center gap-6 p-6">
          <section
            lang="en"
            dir="ltr"
            className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8"
          >
            <h1 className="text-2xl font-semibold text-ink">
              {enCommon.error.title}
            </h1>
            <p className="mt-3 text-base text-muted">
              {enCommon.error.description}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
              >
                {enCommon.error.retry}
              </button>
            </div>
          </section>
          <section
            lang="ar"
            dir="rtl"
            className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8"
          >
            <h2 className="text-2xl font-semibold text-ink">
              {arCommon.error.title}
            </h2>
            <p className="mt-3 text-base text-muted">
              {arCommon.error.description}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => retry()}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
              >
                {arCommon.error.retry}
              </button>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}

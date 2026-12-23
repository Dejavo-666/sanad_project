import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui';

export type DiffEntry = {
  key: string;
  status: 'added' | 'removed' | 'changed';
  before: string[];
  after: string[];
};

const TONES = { added: 'success', removed: 'danger', changed: 'warning' } as const;

/** Changed parts side by side, as text a person can read. */
export function VersionDiff({ entries }: { entries: DiffEntry[] }) {
  const t = useTranslations('studio');
  if (entries.length === 0) {
    return <p className="text-sm text-muted">{t('versions.same')}</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {entries.map((entry) => (
        <li key={entry.key} className="rounded-control border border-line p-2 text-sm">
          <Badge tone={TONES[entry.status]}>{t(`versions.${entry.status}`)}</Badge>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {entry.before.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-muted">{t('versions.previousVersion')}</p>
                {entry.before.map((text, index) => (
                  <p key={index} dir="auto" className="text-ink">{text}</p>
                ))}
              </div>
            ) : null}
            {entry.after.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-muted">{t('versions.thisVersion')}</p>
                {entry.after.map((text, index) => (
                  <p key={index} dir="auto" className="text-ink">{text}</p>
                ))}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

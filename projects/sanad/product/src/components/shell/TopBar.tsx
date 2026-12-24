import { Link } from '@/i18n/navigation';
import { SearchBox } from '@/modules/search/components/SearchBox';
import { LanguageSwitch } from './LanguageSwitch';
import type { ShellUser } from './SideNav';

export type TopBarProps = {
  brandName: string;
  user?: ShellUser | null;
  showSearch?: boolean;
};

export function TopBar({ brandName, user, showSearch = false }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm print:hidden lg:hidden">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-4 py-2">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
            >
              {brandName.slice(0, 1)}
            </span>
            <span>{brandName}</span>
          </Link>

          <div className="flex items-center gap-2">
            {user ? (
              <span
                title={user.name}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            ) : null}
            <LanguageSwitch />
          </div>
        </div>
        {showSearch ? (
          <SearchBox variant="compact" testId="topbar-search-input" />
        ) : null}
      </div>
    </header>
  );
}

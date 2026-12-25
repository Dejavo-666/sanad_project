import fs from 'node:fs';
import path from 'node:path';

export type PageAccess = 'guest' | 'user' | 'unonboarded' | 'reviewer' | 'admin';

export type PageFixtures = {
  projectId: string;
  farmProjectId: string;
  projectStepKey: string;
  handle: string;
  fixId: string;
  postId: string;
  lessonSlug: string;
  courseSlug: string;
  categorySlug: string;
  pieceSlug: string;
  pieceId: string;
  certificateCode: string;
  conversationId: string;
  practicalTaskId: string;
};

export type PageTableEntry = {
  path: string;
  access: PageAccess;
};

export type PageListEntry = PageTableEntry & {
  file: string;
  locale: 'en' | 'ar';
  url: string;
};

/**
 * Every `src/app/[locale]/**\/page.tsx` with a real address, parameter names
 * and the signed-in role needed to open it. The file list is checked against
 * this table by `getPageList` so a new page cannot be forgotten.
 */
export const PAGE_TABLE: Record<string, PageTableEntry> = {
  '/page.tsx': { path: '/', access: 'user' },
  '/[...rest]/page.tsx': { path: '/__missing-page__', access: 'guest' },
  '/design/page.tsx': { path: '/design', access: 'guest' },
  '/(app)/design/uploads/page.tsx': { path: '/design/uploads', access: 'user' },
  '/(app)/projects/new/page.tsx': { path: '/projects/new', access: 'user' },
  '/(app)/projects/page.tsx': { path: '/projects', access: 'user' },
  '/(app)/projects/[id]/page.tsx': { path: '/projects/:projectId', access: 'user' },
  '/(app)/projects/[id]/farm/page.tsx': {
    path: '/projects/:farmProjectId/farm',
    access: 'user',
  },
  '/(app)/projects/[id]/guide/page.tsx': {
    path: '/projects/:projectId/guide',
    access: 'user',
  },
  '/(app)/projects/[id]/guide/step/[key]/page.tsx': {
    path: '/projects/:projectId/guide/step/:projectStepKey',
    access: 'user',
  },
  '/(app)/projects/[id]/guide/print/page.tsx': {
    path: '/projects/:projectId/guide/print',
    access: 'user',
  },
  '/(app)/u/[handle]/page.tsx': { path: '/u/:handle', access: 'user' },
  '/(app)/profile/page.tsx': { path: '/profile', access: 'user' },
  '/(app)/search/page.tsx': { path: '/search', access: 'user' },
  '/(app)/review/page.tsx': { path: '/review', access: 'reviewer' },
  '/(app)/moderation/page.tsx': { path: '/moderation', access: 'reviewer' },
  '/(app)/admin/page.tsx': { path: '/admin', access: 'reviewer' },
  '/(app)/admin/settings/page.tsx': { path: '/admin/settings', access: 'admin' },
  '/(app)/admin/users/page.tsx': { path: '/admin/users', access: 'admin' },
  '/(app)/admin/lesson-pictures/page.tsx': {
    path: '/admin/lesson-pictures',
    access: 'admin',
  },
  '/(app)/admin/sources/page.tsx': { path: '/admin/sources', access: 'admin' },
  '/(app)/admin/domains/page.tsx': { path: '/admin/domains', access: 'admin' },
  '/(app)/admin/usage/page.tsx': { path: '/admin/usage', access: 'admin' },
  '/(app)/admin/regional/page.tsx': { path: '/admin/regional', access: 'admin' },
  '/(app)/admin/content/page.tsx': {
    path: '/admin/content',
    access: 'reviewer',
  },
  '/(app)/admin/content/new/page.tsx': {
    path: '/admin/content/new',
    access: 'admin',
  },
  '/(app)/admin/content/[id]/page.tsx': {
    path: '/admin/content/:pieceId',
    access: 'reviewer',
  },
  '/(app)/admin/content/fix/[id]/page.tsx': {
    path: '/admin/content/fix/:fixId',
    access: 'reviewer',
  },
  '/(app)/library/page.tsx': { path: '/library', access: 'user' },
  '/(app)/library/[slug]/page.tsx': {
    path: '/library/:pieceSlug',
    access: 'user',
  },
  '/(app)/onboarding/page.tsx': { path: '/onboarding', access: 'unonboarded' },
  '/(app)/saved/page.tsx': { path: '/saved', access: 'user' },
  '/(app)/academy/page.tsx': { path: '/academy', access: 'user' },
  '/(app)/academy/[category]/page.tsx': {
    path: '/academy/:categorySlug',
    access: 'user',
  },
  '/(app)/academy/course/[slug]/page.tsx': {
    path: '/academy/course/:courseSlug',
    access: 'user',
  },
  '/(app)/academy/lesson/[slug]/page.tsx': {
    path: '/academy/lesson/:lessonSlug',
    access: 'user',
  },
  '/(app)/academy/lesson/[slug]/edit/page.tsx': {
    path: '/academy/lesson/:lessonSlug/edit',
    access: 'admin',
  },
  '/(app)/academy/lesson/[slug]/history/page.tsx': {
    path: '/academy/lesson/:lessonSlug/history',
    access: 'admin',
  },
  '/(app)/community/rules/page.tsx': { path: '/community/rules', access: 'user' },
  '/(app)/community/new/page.tsx': { path: '/community/new', access: 'user' },
  '/(app)/community/page.tsx': { path: '/community', access: 'user' },
  '/(app)/community/[id]/page.tsx': {
    path: '/community/:postId',
    access: 'user',
  },
  '/(app)/fixes/[id]/page.tsx': { path: '/fixes/:fixId', access: 'user' },
  '/(public)/sign-in/page.tsx': { path: '/sign-in', access: 'guest' },
  '/(public)/sign-up/page.tsx': { path: '/sign-up', access: 'guest' },
  '/(public)/forgot-password/page.tsx': {
    path: '/forgot-password',
    access: 'guest',
  },
  // With a token the page shows its form; without one, only the note that the link does not work.
  '/(public)/reset-password/page.tsx': {
    path: '/reset-password?token=not-a-real-link',
    access: 'guest',
  },
  '/(public)/verify/[code]/page.tsx': {
    path: '/verify/:certificateCode',
    access: 'guest',
  },
  '/(app)/region/page.tsx': { path: '/region', access: 'user' },
  '/(app)/plans/page.tsx': { path: '/plans', access: 'user' },
  '/(app)/skills/record/page.tsx': {
    path: '/skills/record?task=:practicalTaskId',
    access: 'user',
  },
  '/(app)/skills/certificate/[code]/page.tsx': {
    path: '/skills/certificate/:certificateCode',
    access: 'user',
  },
  '/(app)/skills/page.tsx': { path: '/skills', access: 'user' },
  '/(app)/explore/page.tsx': { path: '/explore', access: 'user' },
  '/(app)/explore/[slug]/page.tsx': {
    path: '/explore/:categorySlug',
    access: 'user',
  },
  '/(app)/expert/page.tsx': { path: '/expert', access: 'user' },
  '/(app)/expert/[id]/page.tsx': {
    path: '/expert/:conversationId',
    access: 'user',
  },
  '/(app)/home/page.tsx': { path: '/home', access: 'user' },
};

const PAGE_ROOT = path.join(process.cwd(), 'src', 'app', '[locale]');

function walkPages(dir: string, prefix = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = `${prefix}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkPages(full, relative));
    } else if (entry.name === 'page.tsx') {
      results.push(relative);
    }
  }
  return results.sort();
}

export function readPageFiles(): string[] {
  return walkPages(PAGE_ROOT);
}

export function fillPath(pathPattern: string, fixtures: PageFixtures): string {
  let result = pathPattern;
  for (const [key, value] of Object.entries(fixtures)) {
    result = result.split(`:${key}`).join(encodeURIComponent(String(value)));
  }
  return result;
}

export function getPageList(
  locale: 'en' | 'ar',
  fixtures: PageFixtures,
): PageListEntry[] {
  const files = readPageFiles();
  const tableFiles = Object.keys(PAGE_TABLE).sort();
  const missing = files.filter((file) => !tableFiles.includes(file));
  const extra = tableFiles.filter((file) => !files.includes(file));
  if (missing.length > 0 || extra.length > 0) {
    throw new Error(
      `Page table mismatch. Missing from table: ${missing.join(', ') || 'none'}. Without a file: ${extra.join(', ') || 'none'}.`,
    );
  }
  return files.map((file) => {
    const entry = PAGE_TABLE[file]!;
    const localizedPath = fillPath(entry.path, fixtures);
    const url = `/${locale}${localizedPath === '/' ? '' : localizedPath}`;
    return { file, ...entry, locale, url };
  });
}

export function pageListForAccess(
  locale: 'en' | 'ar',
  fixtures: PageFixtures,
  access: PageAccess,
): PageListEntry[] {
  return getPageList(locale, fixtures).filter((page) => page.access === access);
}

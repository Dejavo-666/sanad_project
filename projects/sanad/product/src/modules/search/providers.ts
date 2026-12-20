import 'server-only';
import { communitySearchProvider } from '@/modules/community/search-provider';
import { categoriesSearchProvider } from './providers/categories';
import { documentsSearchProvider } from './providers/documents';
import { factsSearchProvider } from './providers/facts';
import { fixesSearchProvider } from './providers/fixes';
import { guidesSearchProvider } from './providers/guides';
import { lessonsSearchProvider } from './providers/lessons';
import { projectsSearchProvider } from './providers/projects';
import { recordsSearchProvider } from './providers/records';
import type { SearchProvider, SearchProviderKey } from './types';

export const searchProviders: readonly SearchProvider[] = [
  projectsSearchProvider,
  recordsSearchProvider,
  factsSearchProvider,
  documentsSearchProvider,
  guidesSearchProvider,
  fixesSearchProvider,
  lessonsSearchProvider,
  categoriesSearchProvider,
  communitySearchProvider,
];

export const SEARCH_PROVIDERS = searchProviders;
export const providers = searchProviders;

export function getSearchProvider(key: SearchProviderKey): SearchProvider | null {
  return searchProviders.find((provider) => provider.key === key) ?? null;
}

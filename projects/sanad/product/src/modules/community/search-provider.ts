// Stub search provider for task 26-community to replace with community results.
import type { Hit, SearchProvider } from '@/modules/search/types';

export const communitySearchProvider: SearchProvider = {
  key: 'community',
  weight: 0.9,
  group: 'community',
  async search(): Promise<Hit[]> {
    return [];
  },
};

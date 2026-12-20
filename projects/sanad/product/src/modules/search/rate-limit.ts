import 'server-only';

export function getSearchPhotoRateLimitKey(userId: string): string {
  return `search-photo:${userId}`;
}

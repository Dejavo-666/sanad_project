export const CLIENT_MESSAGE_NAMESPACES = [
  'accounts',
  'academy',
  'admin',
  'assistant',
  'claims',
  'common',
  'community',
  'documents',
  'errors',
  'examples',
  'expert',
  'farm',
  'fixes',
  'guides',
  'home',
  'identification',
  'lessonEditor',
  'manualsearch',
  'moderation',
  'nav',
  'plans',
  'preferences',
  'projects',
  'records',
  'regions',
  'safety',
  'search',
  'skills',
  'studio',
  'ui',
  'uploads',
  'visuals',
  'workspace',
] as const;

export type ClientMessageNamespace = (typeof CLIENT_MESSAGE_NAMESPACES)[number];

export function selectClientMessages(
  messages: Record<string, unknown>,
): Record<string, unknown> {
  const selected: Record<string, unknown> = {};
  for (const namespace of CLIENT_MESSAGE_NAMESPACES) {
    if (namespace in messages) {
      selected[namespace] = messages[namespace];
    }
  }
  return selected;
}

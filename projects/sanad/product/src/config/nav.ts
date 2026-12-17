export type NavItemKey =
  | 'home'
  | 'explore'
  | 'expert'
  | 'projects'
  | 'academy'
  | 'community'
  | 'skills'
  | 'saved'
  | 'profile';

export type NavIconName =
  | 'house'
  | 'compass'
  | 'message-square'
  | 'wrench'
  | 'graduation-cap'
  | 'users'
  | 'award'
  | 'bookmark'
  | 'user';

export type NavItem = {
  key: NavItemKey;
  href: string;
  icon: NavIconName;
  enabled: boolean;
  phonePrimary: boolean;
};

export const NAV_ITEMS: readonly NavItem[] = [
  {
    key: 'home',
    href: '/',
    icon: 'house',
    enabled: true,
    phonePrimary: true,
  },

  {
    key: 'explore',
    href: '/explore',
    icon: 'compass',
    enabled: true,
    phonePrimary: false,
  },

  {
    key: 'expert',
    href: '/expert',
    icon: 'message-square',
    enabled: true,
    phonePrimary: true,
  },

  {
    key: 'projects',
    href: '/projects',
    icon: 'wrench',
    enabled: true,
    phonePrimary: true,
  },

  {
    key: 'academy',
    href: '/academy',
    icon: 'graduation-cap',
    enabled: true,
    phonePrimary: true,
  },

  {
    key: 'community',
    href: '/community',
    icon: 'users',
    enabled: false,
    phonePrimary: false,
  },

  {
    key: 'skills',
    href: '/skills',
    icon: 'award',
    enabled: false,
    phonePrimary: false,
  },

  {
    key: 'saved',
    href: '/saved',
    icon: 'bookmark',
    enabled: true,
    phonePrimary: false,
  },

  {
    key: 'profile',
    href: '/profile',
    icon: 'user',
    enabled: true,
    phonePrimary: false,
  },
];

export function getNavItems(): NavItem[] {
  return NAV_ITEMS.filter((item) => item.enabled);
}

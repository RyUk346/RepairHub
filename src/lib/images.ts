/**
 * Generated initials avatar — the guaranteed fallback whenever a user has no
 * photo, or their photo URL fails to load.
 */
export const initialsAvatar = (name?: string | null): string => {
  const seed = encodeURIComponent(name?.trim() || 'RepairHub');
  return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundType=gradientLinear&fontWeight=600`;
};

/** Prefers the stored photo, falls back to generated initials. */
export const avatarFor = (name?: string | null, url?: string | null): string =>
  url?.trim() || initialsAvatar(name);

/** Category-keyed stock photo, used when a service has no image of its own. */
const CATEGORY_PHOTOS: Record<string, string> = {
  plumbing: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800&q=80',
  electrical: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80',
  cleaning: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80',
  'ac-repair': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800&q=80',
  carpentry: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&q=80',
  painting: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800&q=80',
};

const GENERIC_PHOTO = 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=80';

export const serviceImage = (imageUrl?: string | null, categorySlug?: string | null): string =>
  imageUrl || (categorySlug ? CATEGORY_PHOTOS[categorySlug] : undefined) || GENERIC_PHOTO;

export const categoryImage = (slug?: string | null): string =>
  (slug ? CATEGORY_PHOTOS[slug] : undefined) || GENERIC_PHOTO;

/**
 * Ready-made portraits offered on the profile page so a user can pick a photo
 * without hosting one themselves.
 */
export const AVATAR_PRESETS: string[] = [
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/men/75.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/men/11.jpg',
  'https://randomuser.me/api/portraits/women/26.jpg',
  'https://randomuser.me/api/portraits/men/54.jpg',
  'https://randomuser.me/api/portraits/women/90.jpg',
];

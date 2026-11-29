export const PRIMARY_NAV_ITEMS = [
  { href: '/', label: 'Jelajah', iconKey: 'compass' },
  { href: '/acak', label: 'Acak', iconKey: 'dice' },
  { href: '/favorit', label: 'Favorit', iconKey: 'heart' },
  { href: '/usulkan', label: 'Usulkan', iconKey: 'plus' },
  { href: '/profil', label: 'Profil', iconKey: 'user' },
];

export const DESKTOP_CENTER_NAV_ITEMS = PRIMARY_NAV_ITEMS.filter(
  (item) => item.href !== '/profil'
);

export function isNavItemActive(pathname, href) {
  if (!pathname) {
    return false;
  }

  if (href === '/') {
    return pathname === '/' || pathname.startsWith('/tempat/');
  }

  if (href === '/profil') {
    return pathname === '/profil' || pathname.startsWith('/admin');
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

import FavoritesView from '@/components/favorites/FavoritesView';

export const metadata = {
  title: 'Tempat Favorit — KulinerID',
  description: 'Akses daftar tempat kuliner favoritmu di Semarang, Bandung, dan Jakarta bahkan saat offline.',
};

export default function FavoritesPage() {
  return <FavoritesView />;
}

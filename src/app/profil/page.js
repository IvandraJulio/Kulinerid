import { Suspense } from 'react';
import { getCurrentUserWithStats } from '@/lib/auth';
import ProfileView from '@/components/profile/ProfileView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Profil & Akun — KulinerID',
  description: 'Masuk, daftar, dan kelola preferensi kuliner favoritmu di KulinerID.',
};

export default async function ProfilePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialTab = resolvedSearchParams?.tab === 'register' ? 'register' : 'login';

  let initialUser = null;
  try {
    initialUser = await getCurrentUserWithStats();
  } catch (error) {
    console.error('[Page /profil]', error);
  }

  return (
    <Suspense fallback={null}>
      <ProfileView initialUser={initialUser} initialTab={initialTab} />
    </Suspense>
  );
}

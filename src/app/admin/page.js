import { getCurrentUser } from '@/lib/auth';
import { getActiveCities } from '@/lib/places-db';
import { getAllPlacesForAdmin, getSubmissionsForAdmin } from '@/lib/admin-db';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import AdminDashboardView from '@/components/admin/AdminDashboardView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Panel Admin — KulinerID',
  description: 'Kelola daftar tempat kuliner dan moderasi usulan pengguna di KulinerID.',
};

export default async function AdminPage() {
  let currentUser = null;
  try {
    currentUser = await getCurrentUser();
  } catch (error) {
    console.error('[Page /admin] auth check failed:', error);
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return <AdminAccessDenied isAuthenticated={Boolean(currentUser)} />;
  }

  let initialPlaces = [];
  let initialSubmissions = [];
  let cities = [];

  try {
    [initialPlaces, initialSubmissions, cities] = await Promise.all([
      getAllPlacesForAdmin(),
      getSubmissionsForAdmin('pending'),
      getActiveCities(),
    ]);
  } catch (error) {
    console.error('[Page /admin] data load failed:', error);
  }

  return (
    <AdminDashboardView
      initialPlaces={initialPlaces}
      initialSubmissions={initialSubmissions}
      cities={cities}
    />
  );
}

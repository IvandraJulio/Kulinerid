import { getActiveCities } from '@/lib/places-db';
import { ACTIVE_CITIES } from '@/lib/cities';
import SubmitPlaceForm from '@/components/submissions/SubmitPlaceForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Usulkan Tempat — KulinerID',
  description: 'Rekomendasikan tempat makan atau kafe hidden gem favoritmu untuk masuk ke direktori KulinerID.',
};

export default async function SubmitPlacePage() {
  let initialCities = ACTIVE_CITIES;
  try {
    const dbCities = await getActiveCities();
    if (dbCities.length > 0) {
      initialCities = dbCities;
    }
  } catch (error) {
    console.error('[Page /usulkan]', error);
  }

  return <SubmitPlaceForm initialCities={initialCities} />;
}

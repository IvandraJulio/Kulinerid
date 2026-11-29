import { getActiveCities } from '@/lib/places-db';
import { ACTIVE_CITIES } from '@/lib/cities';
import RandomizerView from '@/components/randomizer/RandomizerView';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Acak Tempat Makan — KulinerID',
  description: 'Bingung makan apa? Pilih kota, area, dan budget lalu biarkan KulinerID memilihkan untukmu.',
};

export default async function RandomizerPage() {
  let initialCities = ACTIVE_CITIES;
  try {
    const dbCities = await getActiveCities();
    if (dbCities.length > 0) {
      initialCities = dbCities;
    }
  } catch (error) {
    console.error('[Page /acak]', error);
  }

  return <RandomizerView initialCities={initialCities} />;
}

import { DEFAULT_CITY_SLUG } from '@/lib/cities';
import { getActiveCities, getFilteredPlaces } from '@/lib/places-db';
import ExploreView from '@/components/places/ExploreView';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let initialCities = [];
  let initialPlaces = [];

  try {
    [initialCities, initialPlaces] = await Promise.all([
      getActiveCities(),
      getFilteredPlaces({ city: DEFAULT_CITY_SLUG }),
    ]);
  } catch (error) {
    console.error('[Page /]', error);
  }

  return (
    <ExploreView
      initialCities={initialCities}
      initialPlaces={initialPlaces}
      initialCitySlug={DEFAULT_CITY_SLUG}
    />
  );
}

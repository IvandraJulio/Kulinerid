import { notFound } from 'next/navigation';
import { getPlaceBySlug } from '@/lib/places-db';
import PlaceDetailView from '@/components/places/PlaceDetailView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const place = await getPlaceBySlug(slug);
    if (!place) {
      return {
        title: 'Tempat Tidak Ditemukan — KulinerID',
      };
    }

    return {
      title: `${place.name} (${place.area}, ${place.city_name}) — KulinerID`,
      description: place.description,
    };
  } catch {
    return {
      title: 'Detail Tempat — KulinerID',
    };
  }
}

export default async function PlaceDetailPage({ params }) {
  const { slug } = await params;
  const place = await getPlaceBySlug(slug);

  if (!place) {
    notFound();
  }

  return <PlaceDetailView place={place} />;
}

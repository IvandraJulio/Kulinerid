import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { HTTP_CACHE_CONTROL, invalidateCatalogCache } from '@/lib/cache';
import { getCityBySlug, getPlaceBySlug } from '@/lib/places-db';
import {
  deletePlaceBySlug,
  getPlaceBySlugForAdmin,
  updatePlaceRecord,
} from '@/lib/admin-db';
import { validatePlaceInput } from '@/lib/admin-places';

function mergePlacePayload(existingPlace, body) {
  return {
    name: body?.name ?? existingPlace.name,
    citySlug: body?.city_slug ?? body?.citySlug ?? existingPlace.city_slug,
    area: body?.area ?? existingPlace.area,
    category: body?.category ?? existingPlace.category,
    description: body?.description ?? existingPlace.description,
    priceMin: body?.price_min ?? body?.priceMin ?? existingPlace.price_min,
    priceMax: body?.price_max ?? body?.priceMax ?? existingPlace.price_max,
    priceLabel: body?.price_label ?? body?.priceLabel ?? existingPlace.price_label,
    openTime: body?.open_time ?? body?.openTime ?? existingPlace.open_time,
    closeTime: body?.close_time ?? body?.closeTime ?? existingPlace.close_time,
    is24Hours: body?.is_24_hours ?? body?.is24Hours ?? existingPlace.is_24_hours,
    address: body?.address ?? existingPlace.address,
    gmapsUrl: body?.gmaps_url ?? body?.gmapsUrl ?? existingPlace.gmaps_url,
    imageUrl: body?.image_url ?? body?.imageUrl ?? existingPlace.image_url,
    signatureMenus:
      body?.signature_menus ?? body?.signatureMenus ?? existingPlace.signature_menus,
    facilities: body?.facilities ?? existingPlace.facilities,
    curatedTags: body?.curated_tags ?? body?.curatedTags ?? existingPlace.curated_tags,
    isPublished: body?.is_published ?? body?.isPublished ?? existingPlace.is_published,
  };
}

export async function GET(_request, { params }) {
  try {
    const { slug } = await params;
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Slug tempat kuliner tidak valid.' },
        { status: 400 }
      );
    }

    const place = await getPlaceBySlug(slug);
    if (!place) {
      return NextResponse.json(
        { ok: false, error: 'Tempat kuliner tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { ok: true, data: place },
      { headers: { 'Cache-Control': HTTP_CACHE_CONTROL.PLACE_DETAIL } }
    );
  } catch (error) {
    console.error('[API GET /api/places/[slug]]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat detail tempat kuliner.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const adminCheck = await getAdminUser();
    if (!adminCheck.user) {
      return NextResponse.json(
        { ok: false, error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const { slug } = await params;
    const existingPlace = await getPlaceBySlugForAdmin(slug);
    if (!existingPlace) {
      return NextResponse.json(
        { ok: false, error: 'Tempat kuliner tidak ditemukan.' },
        { status: 404 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data pembaruan tidak valid.' },
        { status: 400 }
      );
    }

    const validation = validatePlaceInput(mergePlacePayload(existingPlace, body));
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstError || 'Periksa kembali data tempat kuliner yang diubah.',
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const cityRecord = await getCityBySlug(validation.sanitized.citySlug);
    if (!cityRecord) {
      return NextResponse.json(
        { ok: false, error: 'Kota yang dipilih belum tersedia di KulinerID.' },
        { status: 400 }
      );
    }

    const updatedPlace = await updatePlaceRecord(
      existingPlace,
      cityRecord,
      validation.sanitized
    );
    invalidateCatalogCache([slug, updatedPlace.slug]);

    return NextResponse.json({ ok: true, data: updatedPlace });
  } catch (error) {
    console.error('[API PATCH /api/places/[slug]]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memperbarui data tempat kuliner.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const adminCheck = await getAdminUser();
    if (!adminCheck.user) {
      return NextResponse.json(
        { ok: false, error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const { slug } = await params;
    const deletedPlace = await deletePlaceBySlug(slug);
    if (!deletedPlace) {
      return NextResponse.json(
        { ok: false, error: 'Tempat kuliner tidak ditemukan.' },
        { status: 404 }
      );
    }

    invalidateCatalogCache(deletedPlace.slug || slug);

    return NextResponse.json({ ok: true, data: deletedPlace });
  } catch (error) {
    console.error('[API DELETE /api/places/[slug]]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal menghapus tempat kuliner.' },
      { status: 500 }
    );
  }
}
